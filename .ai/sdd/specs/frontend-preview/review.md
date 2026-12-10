# Integration Review — `metro-web` / `metro-core`

## 1. Findings and decisions

| Finding | Identified by | Decision | Justification |
| --- | --- | --- | --- |
| **F1 — Core and notifications are separate HTTP hosts.** | AI inspection of pulled controllers and compose config | Accept; split same-origin proxy routing | Notifications live on port 8081; Core lives on 8080. Direct browser CORS coupling is avoided through dev/Nginx proxies. |
| **F2 — The old local role switch was not authorization.** | AI inspection | Replace with signed-in role navigation and route guards | Core now uses canonical `Passenger`/`Staff` policies. Server authorization remains mandatory. |
| **F3 — Staff command forms must follow Core payloads and expose backend failures.** | AI API/UI comparison | Add forms for stop/line/schedule/ticket/disruption/validation commands; defer capacity writes | Typed service calls mirror Core command DTOs; backend remains authoritative for domain validation and authorization. |
| **F4 — Access-token persistence could create XSS exposure.** | AI review | Keep tokens in memory | Reload requires a new sign-in; refresh-on-reload remains a known limitation. |
| **F5 — Ticket acquisition may be retried after a network failure.** | AI review | Reuse an idempotency key for a retry of the same visible purchase | Prevents the UI from generating an unrelated request ID for a retry before success is confirmed. |
| **F6 — Runtime build/test verification was not available.** | AI review | Record honestly; require a local run | Editor diagnostics reported no errors, but test discovery had no controller and task execution had no terminal. |

## 2. Traceability

| Project source / decision | Requirement | Design element | Task | Acceptance evidence |
| --- | --- | --- | --- | --- |
| `SRC-01`–`SRC-03` | `WEB-API-03` | Dashboard/network API queries | `WEB-API-T03` | Network spec checks that backend lines and trip data render |
| `SRC-04`, `SRC-05` | `WEB-API-04` | Ticket types, wallet, and idempotent acquire request | `WEB-API-T04` | API service contract and authenticated purchase flow |
| `SRC-07` | `WEB-API-02`, `WEB-API-05` | Auth session, subscriptions, notifications | `WEB-API-T02`, `WEB-API-T05` | Auth spec checks bearer token on `/users/me`; UI calls notification routes |
| `SRC-08`, `SRC-09`, `ADR-003` | `WEB-API-06` | Staff guards and read-only views | `WEB-API-T02`, `WEB-API-T06` | Anonymous staff navigation is tested; data APIs use staff endpoints |
| `ADR-004`, `D-UI-02` | `WEB-API-01` | API and notifications proxies | `WEB-API-T01` | Source config routes paths to distinct upstreams |
| `FR-OPS-*`, `FR-DIS-*`, `FR-TKT-01`, `FR-VAL-01` | `WEB-API-06` | Staff action forms and typed API commands | `WEB-API-T08` | `staff.page.spec.ts` renders the action screen; API contract specs assert route and payload shapes |

## 3. Testability challenge

1. If Core returns no trips for a valid line/date, the screen must show an empty state and retain the selected line.
2. If a ticket acquisition succeeds, exactly one request uses an `Idempotency-Key`, then the wallet refreshes; a failed retry reuses that key.
3. If an anonymous user opens `/staff`, navigation must redirect to login; if a Passenger opens it, access must remain denied.

## 4. AI-use and human-decision record

- **AI contribution:** Inspected the pulled Core/notifications controllers, DTOs, role policies, compose ports, and Angular pages; added API service, routing, and UI integration.
- **Human direction:** Connect Metro Web after pulling the updated Metro Core repository.
- **Implementation boundary:** Staff command UI uses Core endpoints; no backend code, real payment provider, staff capacity editor, or password-recovery UI was added.
