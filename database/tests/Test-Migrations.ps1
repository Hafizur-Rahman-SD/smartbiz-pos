param(
    [string]$PostgresBin,
    [string]$FlywayCommand,
    [string]$PsqlCommand
)

$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../..')).Path

if (-not $PostgresBin) {
    $PostgresBin = Join-Path $repoRoot '.tools/postgresql-18.7/pgsql/bin'
}
if (-not $FlywayCommand) {
    $FlywayCommand = Join-Path $repoRoot '.tools/flyway-13.15.0/flyway-13.15.0/flyway.cmd'
}
$PostgresBin = (Resolve-Path -LiteralPath $PostgresBin).Path
$FlywayCommand = (Resolve-Path -LiteralPath $FlywayCommand).Path
if (-not $PsqlCommand) {
    $PsqlCommand = Join-Path $PostgresBin 'psql.exe'
}
$psql = (Resolve-Path -LiteralPath $PsqlCommand).Path
$pgCtl = Join-Path $PostgresBin 'pg_ctl.exe'
$initDb = Join-Path $PostgresBin 'initdb.exe'
$config = Join-Path $repoRoot 'database/flyway.conf'
$migrations = (Join-Path $repoRoot 'database/migrations').Replace('\', '/')
$integrityTest = Join-Path $PSScriptRoot 'integrity.sql'
$runId = [Guid]::NewGuid().ToString('N')
$run = New-Item -ItemType Directory -Path (Join-Path $repoRoot ".tools/p04-test/$runId") -Force
$data = Join-Path $run.FullName 'data'
$log = Join-Path $run.FullName 'postgres.log'
$owner = 'p04_owner'

function Invoke-Checked {
    param([string]$Executable, [string[]]$Arguments)

    & $Executable @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "$([IO.Path]::GetFileName($Executable)) exited with $LASTEXITCODE. Local run directory: $($run.FullName)"
    }
}

$listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
$listener.Start()
$port = $listener.LocalEndpoint.Port
$listener.Stop()
$started = $false
$previousTelemetrySetting = $env:REDGATE_DISABLE_TELEMETRY
$env:REDGATE_DISABLE_TELEMETRY = 'true'

Push-Location -LiteralPath $run.FullName
try {
    Invoke-Checked $initDb @('--pgdata', $data, '--username', $owner, '--auth=trust', '--locale=C', '--encoding=UTF8')
    Invoke-Checked $pgCtl @('start', '-D', $data, '-l', $log, '-w', '-o', "-h 127.0.0.1 -p $port")
    $started = $true
    $connection = @('-X', '--no-password', '-v', 'ON_ERROR_STOP=1', '-h', '127.0.0.1', '-p', "$port", '-U', $owner)
    Invoke-Checked $psql ($connection + @('-d', 'postgres', '-c', 'CREATE DATABASE p04_fresh'))
    Invoke-Checked $psql ($connection + @('-d', 'postgres', '-c', 'CREATE DATABASE p04_upgrade'))

    $flywayOptions = @("-configFiles=$config", "-locations=filesystem:$migrations", "-user=$owner", '-password=')
    $fresh = $flywayOptions + "-url=jdbc:postgresql://127.0.0.1:$port/p04_fresh"
    $seedSeparateSchema = "CREATE SCHEMA outside_smartbiz; CREATE TABLE outside_smartbiz.sentinel (id integer PRIMARY KEY); INSERT INTO outside_smartbiz.sentinel VALUES (1)"
    Invoke-Checked $psql ($connection + @('-d', 'p04_fresh', '-c', $seedSeparateSchema))
    Invoke-Checked $FlywayCommand ($fresh + 'migrate')
    Invoke-Checked $FlywayCommand ($fresh + 'validate')
    Invoke-Checked $FlywayCommand ($fresh + 'migrate')
    $assertSeparateSchema = 'DO $$ BEGIN IF NOT EXISTS (SELECT FROM outside_smartbiz.sentinel WHERE id = 1) THEN RAISE EXCEPTION ''An unrelated schema lost its fixture''; END IF; END $$;'
    Invoke-Checked $psql ($connection + @('-d', 'p04_fresh', '-c', $assertSeparateSchema))
    Invoke-Checked $psql ($connection + @('-d', 'p04_fresh', '-f', $integrityTest))

    $upgrade = $flywayOptions + "-url=jdbc:postgresql://127.0.0.1:$port/p04_upgrade"
    Invoke-Checked $FlywayCommand ($upgrade + @('-target=1', 'migrate'))
    $seed = "INSERT INTO smartbiz.organizations (id, name) VALUES ('00000000-0000-0000-0000-000000000099', 'Upgrade fixture')"
    Invoke-Checked $psql ($connection + @('-d', 'p04_upgrade', '-c', $seed))
    Invoke-Checked $FlywayCommand ($upgrade + 'migrate')
    Invoke-Checked $FlywayCommand ($upgrade + 'validate')
    $assertUpgrade = @'
DO $$ BEGIN
    IF NOT EXISTS (SELECT FROM smartbiz.organizations WHERE id = '00000000-0000-0000-0000-000000000099'
                   AND name = 'Upgrade fixture')
       OR (SELECT COUNT(*) FROM smartbiz.flyway_schema_history WHERE success AND type = 'SQL') <> 4 THEN
        RAISE EXCEPTION 'Upgrade lost the V001 fixture or the migration history is incomplete';
    END IF;
END $$;
'@
    $upgradeAssertionFile = Join-Path $run.FullName 'assert-upgrade.sql'
    [IO.File]::WriteAllText($upgradeAssertionFile, $assertUpgrade)
    Invoke-Checked $psql ($connection + @('-d', 'p04_upgrade', '-f', $upgradeAssertionFile))
    Invoke-Checked $psql ($connection + @('-d', 'p04_upgrade', '-f', $integrityTest))
    'P04 passed: fresh migration, repeat migration, V001 upgrade, and both integrity test runs.'
} finally {
    try {
        if ($started) {
            Invoke-Checked $pgCtl @('stop', '-D', $data, '-m', 'fast', '-w')
        }
    } finally {
        $env:REDGATE_DISABLE_TELEMETRY = $previousTelemetrySetting
        Pop-Location
    }
}
