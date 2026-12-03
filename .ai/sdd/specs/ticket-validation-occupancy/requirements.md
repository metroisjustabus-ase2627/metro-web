# Feature Specification — `ticket-validation-occupancy` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/ticket-validation-occupancy/`
- **Parent system spec:** `docs/spec/requirements.md` v2 (`FR-VAL-01..04`, `FR-OCC-01..03`, `NFR-SEC-02`; decisions `D-02`, `D-03`, `D-05`; assumptions `A-02`, `A-03`, `A-04`; open question `Q-01`)
- **Related ADRs:** `docs/adr/ADR-002-transactional-outbox-and-idempotency.md`, `docs/adr/ADR-003-canonical-roles-and-authorization.md`
- **Status:** Approved 2026-12-03 — team sign-off: proposals by Pepe and Daniel accepted by Filippo (majority of the team); see `.ai/sdd/decision-log.md`

## 1. Feature Description, User Stories, and Context

Provides the simulated on-board validator screen (`/staff/validator`, `D-02`), the Staff exact trip-occupancy dashboard (`/staff/occupancy`, `FR-OCC-02`), and the categorical passenger occupancy level indicator (`Low`, `Medium`, `High`, `Full` — `FR-OCC-03`, `D-05`) rendered inside public `network-consultation` views.

### User Stories
- **US-WEB-VAL-01:** As a **Simulated Validator** (`Staff` role per proposed `VAL-D2`), I want a simple screen to enter/select `(TicketId, Trip, Date, Time)` and immediately see whether the validation was accepted (with remaining journeys or duplicate notice) or rejected with an exact reason, so that boarding checks are easy to operate and demonstrate.
- **US-WEB-VAL-02:** As **Operational staff**, I want an occupancy dashboard displaying exact `Capacity`, `Occupancy`, and non-negative `AvailableCapacity` per scheduled trip, so that I can monitor crowding.
- **US-WEB-VAL-03:** As a **Visitor** or **Passenger**, I want to see a trip's occupancy level (`Low`, `Medium`, `High`, `Full`) without raw headcounts when browsing timetables.

### Supporting Project Statement Passages (`v1.1`, 2026-11-17)
- **Technical Description §5 (validation) [`SRC-05`]:** *"record successful validations"*; validity depends on *"type, current state, previous validations, and the time"*.
- **Technical Description §6 (occupancy) [`SRC-06`]:** *"occupancy of scheduled trips and their available capacity"*; to staff and *"where appropriate, to passengers"*.
- **Technical Description §10 (failures) [`SRC-10`]:** no *"same ticket… same validation… same notification multiple times"*.

### Actors, Inputs, Outputs, and External Dependencies
- **Actors:** `Validator (simulated)` (`Staff` per `VAL-D2`), `Operational staff` (exact occupancy dashboard), `Visitor` / `Passenger` (categorical occupancy badge).
- **Inputs:** Validation form `(TicketId, TripTemplateId, TripDate, TimestampUtc)`, staff trip/date selector.
- **Outputs:** `POST /api/v1/validations` and `GET /api/v1/staff/trips/{tripTemplateId}/{date}/occupancy`; structured visual accepted/duplicate/rejection-reason panels; staff numeric occupancy table; passenger categorical pill (`Low`/`Medium`/`High`/`Full`).
- **External components / interfaces:** `metro-core` via Nginx `/api/` proxy. Never computes occupancy or ticket validity locally (`Principles #1`, `#2`).

### Scope and Boundaries
- **In scope:** Simulated validator UI (`FR-VAL-01..04`), machine-readable rejection reason mapper (`unknown_ticket`, `expired`, `exhausted`, `not_yet_valid`, `trip_cancelled`), Staff exact occupancy view (`FR-OCC-01`, `FR-OCC-02`), Passenger categorical `OccupancyLevelBadge` (`FR-OCC-03`), and `Staff` route guards (`NFR-SEC-02`).
- **Out of scope:** Hardware NFC/QR scanners, alighting counters (`docs/spec/requirements.md` §7), historical analytics (`history-reporting`).

## 2. Requirements (EARS + Origin, ISO/IEC/IEEE 29148)

| ID | Statement (EARS) | Source | Origin | Pri |
| --- | --- | --- | :---: | :---: |
| `FR-VAL-01` | While authenticated as `Staff` (`VAL-D2`), the web app shall provide `/staff/validator` accepting `(TicketId, TripTemplateId, TripDate, Timestamp)` (serialized to UTC), submitting `POST /api/v1/validations`, and clearly displaying accepted vs rejected outcomes. | SRC-05 | S + T (D-02) | Must |
| `FR-VAL-02` | When `POST /api/v1/validations` returns `Accepted = true`, the UI shall display the confirmation state and updated `RemainingJourneys` (or `"Unlimited"`). | SRC-05 | S | Must |
| `FR-VAL-03` | When `POST /api/v1/validations` returns `Accepted = false`, the UI shall map every machine-readable `ReasonCode` (`unknown_ticket`, `expired`, `exhausted`, `not_yet_valid`, `trip_cancelled`) to an unmistakable English explanation and display the code. | SRC-05 | D | Must |
| `FR-VAL-04` | When `POST /api/v1/validations` returns `Accepted = true` with `Duplicate = true`, the UI shall indicate that the ticket was already validated for this trip and no extra journey was consumed. | SRC-10 | S + T (D-03) | Must |
| `FR-OCC-01` | After an accepted (non-duplicate) validation on a trip, refreshing `/staff/occupancy` shall reflect the incremented occupancy returned by `metro-core`. | SRC-06 | S | Must |
| `FR-OCC-02` | While authenticated as `Staff`, `/staff/occupancy` shall query `GET /api/v1/staff/trips/{tripTemplateId}/{date}/occupancy` and display exact `Capacity`, `Occupancy`, and `AvailableCapacity` (`>= 0`). | SRC-06 | S | Must |
| `FR-OCC-03` | On public/passenger `network-consultation` views, the `OccupancyLevelBadge` component shall display only the categorical `OccupancyLevel` (`Low`, `Medium`, `High`, `Full`) returned by `metro-core` and never display exact headcounts (`D-05`). | SRC-06 | S + T (D-05) | Should |
| `NFR-SEC-02` | `/staff/validator` and `/staff/occupancy` routes shall require `roleGuard('Staff')` (`VAL-D2`). | SRC-08 | D + T (ADR-003, VAL-D2) | Must |

## 3. Acceptance Scenarios (Given / When / Then)

```gherkin
Scenario: WEB-VAL-S1 — Simulated validator displays accepted, duplicate, and all 5 rejection reasons (FR-VAL-01..04)
  Given an authenticated Staff user on "/staff/validator"
  When POST /api/v1/validations returns {accepted: true, duplicate: false, remainingJourneys: 9}
  Then the panel shows "Validation Accepted" and "9 journeys left"
  When the same submission returns {accepted: true, duplicate: true}
  Then the panel shows "Already validated on this trip (no extra journey consumed)"
  When POST /api/v1/validations returns each reasonCode in ["unknown_ticket", "expired", "exhausted", "not_yet_valid", "trip_cancelled"]
  Then each displays "Validation Rejected" with its exact reason code and readable English explanation

Scenario: WEB-VAL-S2 — Staff occupancy view shows exact numbers while passenger view shows level only (FR-OCC-01..03, D-05)
  Given Staff opens "/staff/occupancy" for trip T1 with Capacity = 10, Occupancy = 8, AvailableCapacity = 2
  Then the table displays exact integers 10, 8, and 2
  Given a Passenger opens "/network/trips/{T1}/2026-11-30" with OccupancyLevel = "High"
  Then OccupancyLevelBadge displays "High" and renders zero raw occupancy counts

Scenario: WEB-VAL-S3 — Passenger cannot access /staff/validator or /staff/occupancy (NFR-SEC-02, VAL-D2)
  Given an authenticated Passenger user
  When navigating to "/staff/validator" or "/staff/occupancy"
  Then roleGuard("Staff") blocks navigation and redirects away
```

## 4. Assumptions, Team Decisions, and Open Questions

| ID | Type | Statement | Reason | Status |
| --- | --- | --- | --- | --- |
| `VAL-D1` | Cross-repo Decision | When occupancy reaches `>= 100%`, UI displays `AvailableCapacity = 0` for Staff and `"Full"` badge for Passengers without disabling the validator form. | Matches backend `VAL-D1` (capacity is not a rejection condition in `FR-VAL-01`). | Accepted 2026-12-03 (as proposed) |
| `VAL-D2` | Cross-repo Decision | Simulated validator screen lives under `/staff/validator` protected by `roleGuard('Staff')`. | Prevents passenger/anonymous abuse while reusing canonical roles (`ADR-003`). | Accepted 2026-12-03 (as proposed) |
| `Q-01` | Cross-repo Open Question | If time-based passes activate on first validation, the validator confirmation panel highlights the newly initialized `ExpiresAtUtc`. | Depends on backend `Q-01` decision. | Accepted 2026-12-03: validity starts at first validation for time-based passes, at acquisition for journey-based tickets |
