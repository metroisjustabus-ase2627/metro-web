# Requirements — `metro-web` frontend/API integration

- **Purpose:** Document the current frontend and its integration with the pulled Metro Core APIs.
- **Status:** Core passenger flows and selected staff write actions are integrated; capacity editing, password recovery, and map data remain unconnected.
- **Sources:** `docs/spec/requirements.md` v2, `docs/spec/metro-is-just-a-bus.md`, `.ai/steering/`, Metro Core API controllers, and the user's request to connect `metro-web` to `metro-core`.

## 1. Scope and boundary

The Angular app calls Metro Core through same-origin `/api/v1/...` routes. It now supports account creation/sign-in/out, live public network and schedule queries, ticket listing/acquisition, notification and subscription management, and staff read views. API mutations remain backend-authoritative; tokens are held in memory only. The notifications API is a separate host routed through the `NOTIFICATIONS_UPSTREAM` proxy.

These frontend requirements describe the implemented client behavior; backend functional requirements remain authoritative for domain rules and authorization.

## 2. Sources

| ID | Source |
| --- | --- |
| `SRC-01`–`SRC-03` | `docs/spec/requirements.md`: network, schedules, and disruptions |
| `SRC-04`–`SRC-09` | `docs/spec/requirements.md`: tickets, validation, occupancy, accounts, operations, and history |
| `ADR-003` | `docs/adr/ADR-003-canonical-roles-and-authorization.md`: canonical `Passenger` and `Staff` roles |
| `D-UI-01` | Earlier direction to build the UI before backend connection; superseded by `D-UI-02` for integration |
| `D-UI-02` | User request to connect `metro-web` to the pulled `metro-core` backend |

## 3. Frontend/API requirements

| ID | Statement | Source / origin | Current evidence |
| --- | --- | --- | --- |
| `WEB-API-01` | The app shall route Core requests through `/api/v1/...` and notification requests through a separately configurable notifications upstream, without environment-specific frontend rebuilds. | `ADR-004`, `D-UI-02` | `src/app/core/metro-api.service.ts`, `proxy.conf.json`, `nginx.conf`, compose files |
| `WEB-API-02` | Login and registration shall call Core, load the current user, retain access/refresh tokens in memory, attach the access token to requests, and clear the session after logout or an authenticated `401`. | `FR-ACC-01`, `FR-ACC-02`, `D-UI-02` | `src/app/core/auth-session.ts`, `auth.interceptor.ts`, `pages/auth.page.*` |
| `WEB-API-03` | Public overview and network screens shall load active lines, dated trips, expected stop times, occupancy levels, and active disruptions from Core, with visible loading/error/empty states. | `FR-NET-01`–`FR-NET-04`, `D-UI-02` | `pages/dashboard.page.*`, `pages/network.page.*` |
| `WEB-API-04` | Passenger ticket screens shall load the authenticated user's tickets and saleable ticket types and submit acquisition requests with an idempotency key. | `FR-TKT-02`–`FR-TKT-05`, `D-UI-02` | `pages/tickets.page.*`, `core/metro-api.service.ts` |
| `WEB-API-05` | Passenger update screens shall load notifications/subscriptions and send create, read, preference-update, and delete operations to the notifications API. | `FR-SUB-01`–`FR-SUB-05`, `D-UI-02` | `pages/updates.page.*`, notifications proxy routes |
| `WEB-API-06` | Staff routes shall require an authenticated `Staff` session, load operational read views, and submit stop, line, schedule, ticket-type, disruption, and ticket-validation commands to Core. | `NFR-SEC-02`, `FR-OPS-01`–`FR-HIS-02`, `D-UI-02` | `core/auth.guards.ts`, `core/metro-api.service.ts`, `pages/staff.page.*`, `pages/history.page.*` |
| `WEB-API-07` | API failures shall produce user-facing messages without presenting sample values as live data or exposing raw transport internals. | `.ai/steering/principles.md`, `D-UI-02` | `core/api-error.ts`, API-backed page templates |
| `WEB-PRE-08` | The layouts shall adapt at the existing narrow-screen breakpoint and use labelled controls where implemented. | D (UI presentation decision) | Component styles/templates; visual/accessibility testing not recorded. |

## 4. Integration characterization scenarios

These describe integrated UI behavior; they do not claim that every backend requirement or write operation is implemented.

```gherkin
Scenario: Browse live network schedules
  Given the visitor opens the network screen while Metro Core is available
  When the visitor selects a line and travel date
  Then the app shows that line's trips and expected stop times returned by Core

Scenario: Buy a passenger ticket type
  Given a Passenger is signed in and a ticket type is on sale
  When the Passenger purchases that type
  Then the app sends an idempotent acquisition request and refreshes the account ticket list

Scenario: Deny an anonymous staff route
  Given no user is signed in
  When the visitor navigates to a staff route
  Then the app redirects them to sign in

Scenario: Register a staff disruption
  Given a Staff user is signed in
  When they submit a valid disruption from the operations screen
  Then the app sends the command to Metro Core and refreshes the active disruption list
```

## 5. Explicit exclusions and unresolved work

- Staff capacity editing is not wired to a UI form.
- Staff command forms provide basic client-side validation; Metro Core remains authoritative for domain validation and authorization.
- Password recovery screens are not implemented.
- Access tokens are not refreshed after expiration; users sign in again after reload or `401`.
- The map artwork remains illustrative; the API does not provide map geometry.
- Dashboard departures query a limited set of lines; do not treat it as a complete departure board.
- Ticket purchase behavior is the Core simulated-payment flow, not a real payment gateway.
