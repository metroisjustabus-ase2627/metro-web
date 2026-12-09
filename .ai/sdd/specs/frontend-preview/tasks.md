# Integration Tasks — `metro-web`

- **Purpose:** Track the frontend integration against the pulled Metro Core and notifications APIs.
- **Status convention:** “Implemented (source inspected)” is not a claim that runtime tests passed.

| Task ID | Description | Requirement(s) | Area / files | Depends on | Verifiable completion condition | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `WEB-API-T01` | Add same-origin Core and notifications proxies for dev and container runtime. | `WEB-API-01` | `proxy.conf.json`, `angular.json`, `nginx.conf`, Docker/compose config | — | Core routes use `API_UPSTREAM`; notification routes use `NOTIFICATIONS_UPSTREAM`. | Implemented (source inspected) |
| `WEB-API-T02` | Implement token-based sign-in, registration, current-user lookup, logout, and route protection. | `WEB-API-02`, `WEB-API-06` | `src/app/core/`, auth page, app shell and routes | `WEB-API-T01` | Tokens attach to current-user calls; role guards deny anonymous/wrong-role routes. | Implemented (source inspected) |
| `WEB-API-T03` | Replace dashboard/network sample records with live line, schedule, and disruption data. | `WEB-API-03` | `dashboard.page.*`, `network.page.*` | `WEB-API-T01` | API line selection/date drives displayed trips and stops; errors and empty results are visible. | Implemented (source inspected) |
| `WEB-API-T04` | Connect passenger ticket types, wallet, and idempotent purchases. | `WEB-API-04` | `tickets.page.*`, `MetroApi` | `WEB-API-T02` | Ticket types and owned tickets load from Core; acquire request includes an idempotency key. | Implemented (source inspected) |
| `WEB-API-T05` | Connect notification inbox, read state, subscriptions, and preference updates. | `WEB-API-05` | `updates.page.*`, proxy config, `MetroApi` | `WEB-API-T01`, `WEB-API-T02` | API results render; create/read/update/delete use the notifications service. | Implemented (source inspected) |
| `WEB-API-T06` | Connect staff operational read views and history reports. | `WEB-API-06` | `staff.page.*`, `history.page.*` | `WEB-API-T02`, `WEB-API-T03` | Staff routes load Core data and guard against non-staff sessions. | Implemented (source inspected) |
| `WEB-API-T07` | Run Angular unit tests, production build, formatter, and type-check; resolve resulting failures. | `WEB-API-01`–`WEB-API-07` | Existing npm scripts and focused specs | `WEB-API-T01`–`T06` | Record exact command outputs and final results in `validation.md`. | Not run; test execution unavailable in this session |
| `WEB-API-T08` | Add staff write forms for line/schedule/ticket/disruption/capacity operations and implement password recovery. | `FR-OPS-*`, `FR-DIS-*`, `FR-TKT-01`, `NFR-SEC-*` | Staff and auth screens | `WEB-API-T02`, `WEB-API-T06` | UI submits approved command payloads and handles validation/authorization errors. | Deferred |

## Dependencies and limitations

`metro-web` currently has one `MetroApi` integration boundary and two runtime upstreams. Staff mutations and token refresh across reloads remain separate work; do not mark those backend capabilities complete based on read-only screens.
