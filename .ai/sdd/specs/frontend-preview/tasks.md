# Integration Tasks — `metro-web`

- **Purpose:** Track the frontend integration against the pulled Metro Core and notifications APIs.
- **Status convention:** “Implemented (source inspected)” is not a claim that runtime tests passed.

| Task ID | Description | Requirement(s) | Area / files | Depends on | Verifiable completion condition | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `WEB-API-T01` | Add same-origin Core and notifications proxies for dev and container runtime. | `WEB-API-01` | `proxy.conf.json`, `angular.json`, `nginx.conf`, Docker/compose config | — | Core routes use `API_UPSTREAM`; notification routes use `NOTIFICATIONS_UPSTREAM`. | Implemented; deployment defaults corrected |
| `WEB-API-T02` | Implement token-based sign-in, registration, current-user lookup, logout, and route protection. | `WEB-API-02`, `WEB-API-06` | `src/app/core/`, auth page, app shell and routes | `WEB-API-T01` | Tokens attach to current-user calls; role guards deny anonymous/wrong-role routes. | Implemented (source inspected) |
| `WEB-API-T03` | Replace dashboard/network sample records with live line, schedule, and disruption data. | `WEB-API-03` | `dashboard.page.*`, `network.page.*` | `WEB-API-T01` | API line selection/date drives displayed trips and stops; errors and empty results are visible. | Implemented (source inspected) |
| `WEB-API-T04` | Connect passenger ticket types, wallet, and idempotent purchases. | `WEB-API-04` | `tickets.page.*`, `MetroApi` | `WEB-API-T02` | Ticket types and owned tickets load from Core; acquire request includes an idempotency key. | Implemented (source inspected) |
| `WEB-API-T05` | Connect notification inbox, read state, subscriptions, and preference updates. | `WEB-API-05` | `updates.page.*`, proxy config, `MetroApi` | `WEB-API-T01`, `WEB-API-T02` | API results render; create/read/update/delete use the notifications service. | Implemented (source inspected) |
| `WEB-API-T06` | Connect staff operational read views and history reports. | `WEB-API-06` | `staff.page.*`, `history.page.*` | `WEB-API-T02`, `WEB-API-T03` | Staff routes load Core data and guard against non-staff sessions. | Implemented (source inspected) |
| `WEB-API-T07` | Run Angular unit tests, production build, formatter, and type-check; resolve resulting failures. | `WEB-API-01`–`WEB-API-07` | Existing npm scripts and focused specs | `WEB-API-T01`–`T06` | Record exact command outputs and final results in `validation.md`. | Complete 2026-12-10; 10 tests pass; build has stylesheet warnings |
| `WEB-API-T08` | Add staff write forms for stops, lines, schedules, disruptions, ticket types, and simulated validation. | `FR-OPS-*`, `FR-DIS-*`, `FR-TKT-01`, `FR-VAL-01` | `staff.page.*`, `MetroApi`, API contract tests | `WEB-API-T02`, `WEB-API-T06` | Forms submit Core command payloads and display success/error results. | Implemented; 10-test suite passes |
| `WEB-API-T09` | Correct deploy defaults and formatting entry point for CI. | `NFR-REL-01`, `CON-CI-01`–`CON-CI-04` | `package.json`, compose files, `cd-prod.yml`, `nginx.conf` | `WEB-API-T01` | Prettier passes; web defaults to port 80; notification upstream defaults to 8090; proxy read timeout is 5s. | Implemented; format and audit checks pass; defaults source-verified |
| `WEB-API-T10` | Implement staff capacity editing and password recovery. | `FR-OCC-*`, `FR-ACC-*` | Staff and auth screens | `WEB-API-T02`, `WEB-API-T06` | Approved Core payloads and validation/errors are wired to user-facing forms. | Deferred |

## Dependencies and limitations

`metro-web` has one `MetroApi` integration boundary and two runtime upstreams. Core validation remains authoritative; token refresh across reloads, staff capacity editing, and password recovery remain separate work.
