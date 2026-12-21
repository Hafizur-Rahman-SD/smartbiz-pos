import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import path from "node:path";
import { setTimeout } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const webDir = path.join(root, "apps", "web");
const jar = path.join(root, "apps", "api", "target", "smartbiz-api.jar");
const host = "127.0.0.1";
const java = process.env.JAVA_HOME
  ? path.join(process.env.JAVA_HOME, "bin", process.platform === "win32" ? "java.exe" : "java")
  : "java";

async function reservePort() {
  const server = createServer();
  server.listen(0, host);
  await once(server, "listening");
  return server;
}

function start(name, executable, args, options = {}) {
  const child = spawn(executable, args, { stdio: ["ignore", "pipe", "pipe"], windowsHide: true, ...options });
  const run = { name, child, output: "", failure: undefined };
  for (const stream of [child.stdout, child.stderr]) {
    stream.on("data", chunk => { run.output = (run.output + chunk).slice(-14000); });
  }
  child.on("error", error => { run.failure = error; });
  return run;
}

async function stop(run) {
  if (!run || run.failure || run.child.exitCode !== null || run.child.signalCode !== null) return;
  const exited = once(run.child, "exit");
  run.child.kill();
  await exited;
}

async function waitForReady(url, run) {
  const deadline = Date.now() + 60000;
  while (Date.now() < deadline) {
    if (run.failure) throw run.failure;
    if (run.child.exitCode !== null || run.child.signalCode !== null) throw new Error(`${run.name} exited early`);

    const response = await fetch(url, { signal: AbortSignal.timeout(1500) }).catch(() => null);
    if (response?.ok && (await response.json()).status === "UP") return;
    await setTimeout(250);
  }
  throw new Error(`${run.name} failed to become ready`);
}

const reservations = await Promise.all([reservePort(), reservePort()]);
const [apiPort, webPort] = reservations.map(server => server.address().port);
await Promise.all(reservations.map(server => new Promise((resolve, reject) => {
  server.close(error => error ? reject(error) : resolve());
})));

const apiOrigin = `http://${host}:${apiPort}`;
const webOrigin = `http://${host}:${webPort}`;
let api;
let web;

try {
  api = start("Spring Boot", java, ["-jar", jar,
    `--server.address=${host}`, `--server.port=${apiPort}`, "--spring.profiles.active=default", "--spring.flyway.enabled=false"]);
  await waitForReady(`${apiOrigin}/actuator/health/readiness`, api);
  web = start("Next.js", process.execPath, [path.join(webDir, "node_modules", "next", "dist", "bin", "next"),
    "start", "--hostname", host, "--port", String(webPort)], {
    cwd: webDir,
    env: { ...process.env, SMARTBIZ_API_ORIGIN: apiOrigin, NEXT_TELEMETRY_DISABLED: "1" },
  });
  await waitForReady(`${webOrigin}/api/health`, web);
  const ready = await fetch(`${webOrigin}/api/health`);
  assert.equal(ready.headers.get("cache-control"), "no-store");
  assert.deepEqual(await ready.json(), { status: "UP" });
  assert.match(await (await fetch(webOrigin)).text(), /Spring Boot is ready to handle requests/);

  await stop(api);
  const unavailable = await fetch(`${webOrigin}/api/health`);
  assert.equal(unavailable.status, 503);
  assert.deepEqual(await unavailable.json(), { status: "DOWN" });
  assert.match(await (await fetch(webOrigin)).text(), /Start the Spring Boot service and check again/);
  console.log("Foundation smoke passed: backend readiness and frontend online/offline states.");
} catch (error) {
  console.error(error);
  for (const run of [api, web]) {
    if (run?.output) console.error(`${run.name} output:\n${run.output}`);
  }
  process.exitCode = 1;
} finally {
  await Promise.all([stop(web), stop(api)]);
}
