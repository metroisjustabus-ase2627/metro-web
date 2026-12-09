# Validation Record — `metro-web` / Metro Core integration

- **Scope:** Authentication, public network queries, passenger tickets, notifications/subscriptions, staff read views, and runtime proxies.
- **Implementation:** Frontend only; Metro Core and notifications code were inspected but not changed.

## 1. Source and editor checks

| Check | Evidence | Result |
| --- | --- | --- |
| Core API contracts | Controllers, DTOs, role policies, and Core compose config | Inspected; live endpoints and host ports were mapped before integration |
| Notifications API contracts | Notifications controllers and `SubscriptionTargetType` enum | Inspected; routing uses the separate notifications upstream; create target uses enum values 1 (Line) and 2 (Stop) |
| Frontend diagnostics | VS Code Problems check for `metro-web` | No errors reported |
| Focused spec files | `app.spec.ts`, `auth-session.spec.ts`, `network.page.spec.ts` | Added/updated; execution not verified |

## 2. Commands and results

The local backend stack was started and its Compose health checks passed. No Angular build, test, formatter, or type-check completed. The frontend-to-backend proxy and browser flows have not yet been verified.

| Attempt / command | Working directory | Result |
| --- | --- | --- |
| VS Code `runTests` for focused specs | `metro-web` | Not run: no test controller/discovered items were available |
| `npm run test:ci` via a temporary VS Code task | `ADS` workspace root, with `--prefix metro-web` | Not run: task runner reported no terminal |
| `npm run build` | `metro-web` repository root | Not run |
| `npm run format:check` | `metro-web` repository root | Not run |
| `npx tsc --noEmit -p tsconfig.app.json` | `metro-web` repository root | Not run |
| `docker compose up --build -d` | `metro-core` repository root | Images built; PostgreSQL and API started, but RabbitMQ failed and notifications could not start |
| `docker compose logs --tail=100 rabbitmq` | `metro-core` repository root | Found RabbitMQ boot failure: `eacces` reading `/var/lib/rabbitmq/.erlang.cookie` |
| Volume inspection and user-level readability check | `metro-core` RabbitMQ volume | Confirmed named volume mounted at `/var/lib/rabbitmq`; cookie was owned by `root:root` with mode `0400`, unreadable to `rabbitmq` (`uid=100`, `gid=101`) |
| Cookie permission repair | `metro-core` RabbitMQ volume | Changed only `.erlang.cookie` owner to `100:101` and mode to `0400`; retained RabbitMQ and PostgreSQL volumes |
| `docker compose up -d` and `docker compose ps` | `metro-core` repository root | **Passed:** API, notifications, PostgreSQL, and RabbitMQ all reported `healthy`; API exposed on `8080`, notifications on `8081` |
| Browser checks of `/health`, `/api/v1/lines`, and frontend network requests | Browser | Not yet confirmed; backend container health does not verify the Angular dev proxy |

## 3. Limitations and follow-up

- `problems` showing no editor errors is not equivalent to Angular compilation or tests passing.
- Verify `http://localhost:8080/health`, `http://localhost:8081/health`, and `http://localhost:4200/api/v1/lines`; then inspect browser Network requests and test login, schedules, ticket/subscription flows, and staff authorization against seeded data.
- Run the focused Vitest suite, production build, formatter, and type-check when available.
- Access/refresh tokens are memory-only; refresh after reload is not implemented.
- Staff mutations, password recovery, and map data remain unconnected.
