# SmartBiz application foundation

The P06 application uses Next.js 16.5.3, Node.js 24.24.0, Spring Boot 4.2.0, Java 25 and Maven Wrapper 3.10.3. The source for the legacy app remains in `frontend/` and `backend/`. The runnable foundation lives in `apps/web` and `apps/api`.

## Build and run locally

Make Java 25 and Node.js 24 available in the shell. From `apps/api`, run:

```powershell
.\mvnw.cmd -B -ntp verify
java -jar target/smartbiz-api.jar
```

In another shell, from `apps/web`, run:

```powershell
npm ci --ignore-scripts --no-audit --no-fund
npm run lint
npm run build
npm start
```

Open `http://localhost:3000`. The workspace reads Spring Boot readiness through a server-side request. Its same-origin `/api/health` returns `503` if the backend is unavailable. Apps bind to loopback for local development. Set `SMARTBIZ_API_ORIGIN` if the API runs at a different address.

To verify both services with temporary ports, run `node scripts/smoke-foundation.mjs` from the repository root after both builds. The script starts and stops its own processes and checks both ready and unreachable states.

## PostgreSQL development profile

The default backend profile runs the foundation without a database. To enable PostgreSQL on a verified development target, activate the `database` Spring profile and set `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME` and `SPRING_DATASOURCE_PASSWORD` in the process environment. Follow the [database migration guide](../database/README.md) for the Neon direct endpoint and TLS settings. `SMARTBIZ_FLYWAY_ENABLED=true` applies the packaged P04 migrations. Leave migrations disabled for runtime connections after the migration step. The database profile's readiness check includes PostgreSQL connectivity.

GitHub Actions verifies the Maven build, runs lint and builds Next.js, then exercises both services on loopback. Authentication, tenant session context and production proxy configuration follow in their respective phases.
