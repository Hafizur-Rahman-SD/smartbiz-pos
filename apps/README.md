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

GitHub Actions verifies the Maven build, runs lint and builds Next.js, then exercises both services on loopback.

## P07 identity and tenant access

With the `database` profile, `/api/v1/auth/csrf` issues the token and header name for browser mutations. Verified accounts with a BCrypt password can log in through `/api/v1/auth/login`. Fetch a fresh CSRF token after signing in. `/api/v1/auth/me` returns active memberships. Signed-in users can list or revoke their sessions using `/api/v1/auth/sessions` and end the current session with `/api/v1/auth/logout`.

Sessions expire after 30 minutes. The browser cookie uses `Secure`, `HttpOnly` and `SameSite=Lax`. The server stores a digest of the session identifier. `GET /api/v1/branches/{id}/vat-settings` requires the `X-Organization-Id` selector and an active Owner membership. The runtime database role needs the narrow schema and table grants used by the application and must be subject to row-level security.

The PostgreSQL integration tests expect a disposable loopback database named `smartbiz_p07_test`, owned by `p07_owner`, with a separate login role named `p07_runtime`. Set `SMARTBIZ_P07_TEST_JDBC_URL` to its loopback JDBC URL and run `mvnw.cmd -B -ntp verify` from `apps/api`. The suite applies the four migrations and creates its own fixtures. The default build runs the foundation tests and skips this suite when the test database URL is absent.

Next.js authentication routing, registration, email verification, password reset, Google sign-in, invitations, identity throttling and deployed cookie behavior remain follow-on work.
