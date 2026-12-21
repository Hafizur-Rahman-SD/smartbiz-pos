# SmartBiz PostgreSQL migrations

P04 creates the `smartbiz` schema for the approved MVP. Use Flyway 13.15.0 with PostgreSQL 18. The legacy Express/MySQL schema lives under `backend/database/`.

## Local verification on Windows

Run from the repository root with the approved portable tools under `.tools/`.

```powershell
& .\database\tests\Test-Migrations.ps1
```

The runner starts a temporary PostgreSQL instance on loopback and tests a fresh install, a repeat Flyway migration, and V001-to-current upgrade with existing data. Both databases run SQL assertions with an application-style non-owner role and synthetic fixtures. The runner stops the instance and keeps diagnostic files under `.tools/p04-test/`. Alternate tool locations can be passed as `-PostgresBin`, `-FlywayCommand` and `-PsqlCommand`.

This checkout's successful run used the compact PostgreSQL 18.7 package and the Flyway 13.15.0 Java engine with its PostgreSQL module. The local adapters are under `.tools/`.

```powershell
& .\database\tests\Test-Migrations.ps1 `
    -PostgresBin .tools/postgresql-18.7-compact/bin `
    -FlywayCommand .tools/flyway-13.15.0-java/flyway-local.cmd `
    -PsqlCommand .tools/flyway-13.15.0-java/postgres-local.cmd
```

## Applying to a verified development database

In Neon, compare the endpoint with the selected development branch in the Connect dialog. Inspect existing schemas before migration and use the branch's direct endpoint for a migration account. Configure `FLYWAY_URL`, `FLYWAY_USER` and `FLYWAY_PASSWORD` through the local process environment without logging their values. Require TLS verification for the JDBC connection. Run `info` first, review the target and pending migration list, then run `migrate` and `validate` with `-configFiles=database/flyway.conf`.

Use a distinct backend role with only the required schema/table grants. It must not own these tables or have `BYPASSRLS`. After checking the active membership in Spring, set `smartbiz.tenant_id` with `set_config('smartbiz.tenant_id', ?, true)` on the same transaction and connection as all business queries, including reads. The role must remain server-side. Membership, invitations and identity lookup require server authorization for their cross-tenant bootstrap flows. Composite references additionally constrain tenant-owned relationships.

Cash checkout creates an open sale inside its transaction, writes sale items, stock movements, invoice and cash tender, attaches the checkout key, and sets `completed_at` last. Deferred checks reject an unbalanced or unfinished sale. The application applies the balance changes in that same transaction while holding stock row locks. It also consumes invitations and verification/reset challenges with conditional writes and validates active staff permissions.

Keep applied migrations immutable and use forward migrations to correct schema changes. Use the isolated development branch's restore point for recovery and verify ledger counts and totals on a separate restore branch before switching traffic.
