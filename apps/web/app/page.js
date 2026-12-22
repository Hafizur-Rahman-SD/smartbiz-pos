import { readBackendHealth } from "../lib/backend-health.js";

export const dynamic = "force-dynamic";

export default async function Workspace() {
  const status = await readBackendHealth();
  const connected = status === "UP";

  return (
    <div className="workspace">
      <header className="topbar">
        <div className="topbar-inner flex items-center justify-between gap-4">
          <span className="brand flex items-center gap-3">
            <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
            SmartBiz <span>POS</span>
          </span>
          <span className="environment">Local workspace</span>
        </div>
      </header>
      <main className="main-frame mx-auto">
        <h1>Store workspace</h1>
        <section className="connection-panel" aria-labelledby="connection-heading">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 id="connection-heading">Backend connection</h2>
              <p>{connected ? "Spring Boot is ready to handle requests." : "Start the Spring Boot service and check again."}</p>
            </div>
            <span className="service-status" data-status={status}>
              <span aria-hidden="true" />{connected ? "Ready" : "Unavailable"}
            </span>
          </div>
          <a className="health-link" href="/api/health">View health response <span aria-hidden="true">↗</span></a>
        </section>
      </main>
    </div>
  );
}
