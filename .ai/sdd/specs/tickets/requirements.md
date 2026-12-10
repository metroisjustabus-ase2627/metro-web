# Feature Specification — `tickets` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/tickets/`
- **Parent system spec:** `docs/spec/requirements.md` v2 (`FR-TKT-01..06`, `FR-ACC-03`, `NFR-SEC-02`; decision `D-01`, open question `Q-01`)
- **Related ADRs:** `docs/adr/ADR-002-transactional-outbox-and-idempotency.md`, `docs/adr/ADR-003-canonical-roles-and-authorization.md`
- **Status:** Approved 2026-12-03 — team sign-off: proposals by Pepe and Daniel accepted by Filippo (majority of the team); see `.ai/sdd/decision-log.md`

## 1. Feature Description, User Stories, and Context

Provides Operational staff with `/staff/ticket-types` screens to manage and withdraw ticket types, and provides authenticated Passengers with `/tickets` screens to browse on-sale types, acquire tickets via simulated checkout sending a stable `Idempotency-Key` header (`FR-TKT-04`), and view their personal ticket wallet (`Active`, `Exhausted`, `Expired`).

### User Stories
- **US-WEB-TKT-01:** As **Operational staff**, I want screens to create, edit, and withdraw ticket types (price, validity duration, conditions of use, limited or unlimited journeys), so that fare products stay current without disturbing already-issued tickets.
- **US-WEB-TKT-02:** As a **Passenger**, I want to browse ticket types on sale and complete a simulated purchase that reuses the same `Idempotency-Key` if I retry after a timeout or double-click, so that I am never issued duplicate tickets.
- **US-WEB-TKT-03:** As a **Passenger**, I want a "My Tickets" wallet showing each ticket's snapshotted type, state (`Active`, `Exhausted`, `Expired`), remaining journeys (or `Unlimited`), and validity window, while blocking access to other passengers' tickets.

### Supporting Project Statement Passages (`v1.1`, 2026-11-17)
- **Technical Description §4 (tickets) [`SRC-04`]:** types differ in *"price, period of validity, conditions of use, or number of permitted journeys"*; passengers *"acquire tickets and consult the tickets associated with their account"*.
- **Technical Description §5 (validation) [`SRC-05`]:** validity depends on *"type, current state, previous validations, and the time"*.
- **Technical Description §8 (operational staff) [`SRC-08`]:** staff *"manage ticket information"*.
- **Technical Description §10 (failures) [`SRC-10`]:** no *"same ticket… same validation… same notification multiple times"*.

### Actors, Inputs, Outputs, and External Dependencies
- **Actors:** `Operational staff` (`/staff/ticket-types`), `Passenger` (`/tickets/buy`, `/tickets/mine`, `/tickets/:id`).
- **Inputs:** Ticket type form (`Name`, `Price`, `ValidityDurationMinutes`, `ConditionsOfUse`, `PermittedJourneys?`), simulated purchase confirmation with client-generated `Idempotency-Key` (`crypto.randomUUID()`), Passenger/Staff JWT.
- **Outputs:** HTTP calls to `/api/v1/ticket-types*` and `/api/v1/tickets*` (`Idempotency-Key` header on `POST /api/v1/tickets/acquire`); ticket wallet cards, state badges (`Active`, `Exhausted`, `Expired`), `409 Conflict` / `403 Forbidden` alerts.
- **External components / interfaces:** `metro-core` via Nginx `/api/` proxy.

### Scope and Boundaries
- **In scope:** Staff ticket-type CRUD & withdraw UI (`FR-TKT-01`), Passenger on-sale catalog (`FR-TKT-02`), simulated payment confirmation & retry-safe `Idempotency-Key` handling (`FR-TKT-03`, `FR-TKT-04`), passenger wallet & ticket detail (`FR-TKT-05`, `FR-TKT-06`, `FR-ACC-03`), and `Staff`/`Passenger` route guards (`NFR-SEC-02`).
- **Out of scope:** Real credit-card forms or payment gateways, refunds, transfers, zone/distance calculators (`docs/spec/requirements.md` §7), computing ticket state client-side (`metro-core` state is authoritative).

## 2. Requirements (EARS + Origin, ISO/IEC/IEEE 29148)

| ID | Statement (EARS) | Source | Origin | Pri |
| --- | --- | --- | :---: | :---: |
| `FR-TKT-01` | While authenticated as `Staff`, the web app shall provide `/staff/ticket-types` screens to create, edit, and withdraw ticket types specifying `Name`, `Price > 0`, `ValidityDurationMinutes > 0` (`TKT-D4`), `ConditionsOfUse`, and `PermittedJourneys` (`> 0` or unlimited). | SRC-04, SRC-08 | S | Must |
| `FR-TKT-02` | While authenticated (`Passenger` or `Staff`), the web app shall display only ticket types currently on sale (`GET /api/v1/ticket-types?onSale=true`) with price, validity duration, conditions of use, and permitted journeys. | SRC-04 | D | Must |
| `FR-TKT-03` | When an authenticated `Passenger` confirms acquisition of an on-sale ticket type via simulated checkout (`D-01`), the web app shall send `POST /api/v1/tickets/acquire` and on `201 Created` (or `200 OK` replay) navigate to or highlight the newly issued `Active` ticket; on `409 Conflict` (withdrawn type), it shall show a clear English unavailable notice. | SRC-04 | S + T (D-01) | Must |
| `FR-TKT-04` | For each passenger checkout attempt, the web app shall generate one UUID `Idempotency-Key`, disable duplicate clicks while in flight, and reuse that exact `Idempotency-Key` if the passenger clicks "Retry" after a network timeout (`ADR-002`). | SRC-10 | S | Must |
| `FR-TKT-05` | While authenticated as `Passenger`, the web app shall render `/tickets/mine` (`GET /api/v1/tickets/mine`) showing each ticket's `TypeNameSnapshot`, state badge, remaining journeys (or `"Unlimited"`), and `ExpiresAtUtc` formatted in `Europe/Lisbon` (`A-04`). | SRC-04 | S | Must |
| `FR-TKT-06` | The web app shall display the authoritative ticket state (`Active`, `Exhausted`, `Expired`) returned by `metro-core` with distinct accessible labels. | SRC-05 | D | Must |
| `FR-ACC-03` | While authenticated as `Passenger`, if `GET /api/v1/tickets/{id}` returns `403 Forbidden` (`TKT-D3`), then the web app shall show an access-denied message and link back to `/tickets/mine`. | SRC-04, SRC-07 | D + T (TKT-D3) | Must |
| `NFR-SEC-02` | `/staff/ticket-types*` routes shall require `roleGuard('Staff')`; `/tickets/*` routes shall require `authGuard` / `roleGuard('Passenger')`. | SRC-08 | D + T (ADR-003) | Must |

## 3. Acceptance Scenarios (Given / When / Then)

```gherkin
Scenario: WEB-TKT-S1 — Simulated checkout reuses Idempotency-Key across timeout retry (FR-TKT-03, FR-TKT-04)
  Given an authenticated Passenger on "/tickets/buy" confirming ticket type TT1
  When the first POST /api/v1/tickets/acquire fails with a network timeout after sending Idempotency-Key K1
  And the Passenger clicks "Retry Purchase"
  Then TicketsApi sends POST /api/v1/tickets/acquire with the exact same Idempotency-Key K1
  And on 200 OK or 201 Created the wallet displays the single issued ticket

Scenario: WEB-TKT-S2 — Withdrawn ticket type returns 409 Conflict cleanly (FR-TKT-01, FR-TKT-02, FR-TKT-03)
  Given Staff withdraws ticket type TT1 on "/staff/ticket-types"
  When a Passenger attempts to purchase stale TT1 and metro-core returns 409 Conflict
  Then the UI displays an English notice that the ticket type is no longer on sale and refreshes the catalog

Scenario: WEB-TKT-S3 — Passenger wallet renders Active, Exhausted, Expired, and Unlimited tickets (FR-TKT-05, FR-TKT-06)
  Given GET /api/v1/tickets/mine returns 3 tickets (Active 9 journeys, Exhausted 0 journeys, Expired unlimited)
  When the Passenger opens "/tickets/mine"
  Then all 3 tickets render with accurate state badges, remaining counts ("9", "0", "Unlimited"), and local expiry times

Scenario: WEB-TKT-S4 — Accessing another passenger's ticket renders 403 notice (FR-ACC-03, NFR-SEC-02)
  Given Passenger P2 navigates to "/tickets/{T1}" owned by P1
  When metro-core returns 403 Forbidden
  Then the page displays an access-denied message with a button back to "/tickets/mine"
```

## 4. Assumptions, Team Decisions, and Open Questions

| ID | Type | Statement | Reason | Status |
| --- | --- | --- | --- | --- |
| `TKT-D3` | Cross-repo Decision | Ticket detail page handles `403 Forbidden` explicitly as access denied (and `404` as not found) matching `metro-core`. | Consistent error UX without ambiguous status handling. | Accepted 2026-12-03 (as proposed) |
| `TKT-D4` | Cross-repo Decision | Staff ticket-type form accepts validity duration in human-friendly units (minutes / hours / days) converted to integer `ValidityDurationMinutes > 0`. | Matches backend `ValidityDurationMinutes` while keeping staff entry ergonomic. | Accepted 2026-12-03 (as proposed) |
| `Q-01` | Cross-repo Open Question | When `ExpiresAtUtc` is `null` prior to first validation (proposed for time-based passes), the wallet shows `"Activates on first validation"` once `Q-01` is confirmed. | Prevents showing broken `"Invalid Date"` before `Q-01` is resolved. | Accepted 2026-12-03: validity starts at first validation for time-based passes, at acquisition for journey-based tickets |
