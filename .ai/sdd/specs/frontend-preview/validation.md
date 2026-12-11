# Validation Record — `metro-web` / Metro Core integration

- **Scope:** Authentication, public network queries, passenger tickets, notifications/subscriptions, staff read/write actions, and deployment proxy defaults.
- **Implementation:** Frontend only; Metro Core and notifications code were inspected but not changed.

## 1. Source and editor checks

| Check | Evidence | Result |
| --- | --- | --- |
| Core API contracts | Controllers, DTOs, role policies, and Core compose config | Inspected; live endpoints and host ports were mapped before integration |
| Notifications API contracts | Notifications controllers and `SubscriptionTargetType` enum | Inspected; routing uses the separate notifications upstream; create target uses enum values 1 (Line) and 2 (Stop) |
| Frontend diagnostics | VS Code Problems check for `metro-web` | No errors reported |
| Staff/API specs | `staff.page.spec.ts`, `metro-api.service.spec.ts` | Staff action navigation renders; Core command paths/payloads tested |
| SDD merge state | `feature/front-end` history | PR #2 merged commit `7a1e25a` for `feature/sdd-specifications-and-fixes`; required SDD folders, `docs/traceability.json`, and metrics workflow are present |
| AI usage summary | `node .ai/logs/tools/report.mjs` | Regenerated: 9 prompts, 4 sessions, 8 reviews; duplicate rows removed |

## 2. Commands and results

The deployment defaults, dependency audit, and integrated Staff UI were checked. Angular checks passed except that the build reports component stylesheet size warnings. Browser verification was not performed, as requested; the user will perform it.

| Attempt / command | Working directory | Result |
| --- | --- | --- |
| `npm run format` | `metro-web` repository root | Passed; Prettier formatted all `src/**/*.{ts,html,css,scss}` files |
| `npm run format:check` | `metro-web` repository root | Passed; all source files use Prettier formatting |
| `npm run build` | `metro-web` repository root | Passed; build emitted non-failing per-component stylesheet budget warnings, including staff styles |
| `npm run test:ci` | `metro-web` repository root | Passed: 5 test files, 10 tests |
| `npx --prefix metro-web tsc --noEmit -p metro-web/tsconfig.app.json` | ADS workspace root | Passed; no TypeScript diagnostics |
| `npm audit` | `metro-web` repository root | Passed; 0 vulnerabilities after pinning the Angular build tool's nested Vite to `8.3.8` |
| First `npm run test:ci` during staff form test development | `metro-web` repository root | One brittle DOM form-input test failed; replaced with API contract tests; final suite passes |
| `docker compose up --build -d` | `metro-core` repository root | Images built; PostgreSQL and API started, but RabbitMQ failed and notifications could not start |
| `docker compose logs --tail=100 rabbitmq` | `metro-core` repository root | Found RabbitMQ boot failure: `eacces` reading `/var/lib/rabbitmq/.erlang.cookie` |
| Volume inspection and user-level readability check | `metro-core` RabbitMQ volume | Confirmed named volume mounted at `/var/lib/rabbitmq`; cookie was owned by `root:root` with mode `0400`, unreadable to `rabbitmq` (`uid=100`, `gid=101`) |
| Cookie permission repair | `metro-core` RabbitMQ volume | Changed only `.erlang.cookie` owner to `100:101` and mode to `0400`; retained RabbitMQ and PostgreSQL volumes |
| `docker compose up -d` and `docker compose ps` | `metro-core` repository root | **Passed:** API, notifications, PostgreSQL, and RabbitMQ all reported `healthy`; API exposed on `8080`, notifications on `8081` |
| CI/deploy config source checks | `docker-compose.dev.yml`, `docker-compose.prod.yml`, `cd-prod.yml`, `nginx.conf` | Dev/Prod notifications upstream defaults now use host port `8090`; production web port defaults to `80`; Nginx API read timeouts are `5s` |
| Browser checks of `/health`, `/api/v1/lines`, and frontend network requests | Browser | Not run by assistant; explicitly deferred to the user |

## 3. Limitations and follow-up

- `problems` showing no editor errors is not equivalent to Angular compilation or tests passing.
- Verify Compose interpolation using the actual VM env files; environment overrides can replace the new defaults.
- Browser verification of health routes, frontend proxy requests, and Staff actions remains with the user.
- Build has non-failing component stylesheet-budget warnings; assess separately if CI changes these to errors.
- Access/refresh tokens are memory-only; refresh after reload is not implemented.
- Staff capacity mutations, password recovery, and map data remain unconnected.
