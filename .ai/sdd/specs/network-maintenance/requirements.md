# Feature Specification — `network-maintenance` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/network-maintenance/`
- **Parent system spec:** `docs/spec/requirements.md` v2 (`FR-OPS-01`, `FR-OPS-02`, `FR-OPS-03`, `FR-OCC-04`, `NFR-SEC-02`; assumptions `A-01`, `A-03`, `A-04`)
- **Related ADRs:** `docs/adr/ADR-003-canonical-roles-and-authorization.md`, `docs/adr/ADR-005-specifications-artifacts-vs-prompts.md`
- **Status:** Approved 2026-12-03 — team sign-off: proposals by Pepe and Daniel accepted by Filippo (majority of the team); see `.ai/sdd/decision-log.md`

## 1. Feature Description, User Stories, and Context

Staff-only Angular administration screens (`/staff/network/*`) enabling Operational staff to create, edit, and soft-deactivate stops and ordered lines, define schedules and trip stop times per `ServiceDayType`, and set default line capacities and per-trip capacity overrides.

### User Stories
- **US-WEB-OPS-01:** As **Operational staff**, I want forms to create, update, reorder stops on, and deactivate stops and lines, so that I can maintain the bus network safely.
- **US-WEB-OPS-02:** As **Operational staff**, I want a schedule editor per line and service day type with immediate client UX hints and clear backend validation errors, so that invalid lines (<2 stops) or non-increasing trip times are caught cleanly.
- **US-WEB-OPS-03:** As **Operational staff**, I want to set default line capacity and optional per-trip capacity overrides inside the line and schedule editors.

### Supporting Project Statement Passages (`v1.1`, 2026-11-17)
- **Technical Description §1 (network) [`SRC-01`]:** *"A line defines an ordered sequence of stops"*; schedules *"may vary according to the day of the week"*.
- **Technical Description §6 (occupancy) [`SRC-06`]:** *"occupancy of scheduled trips and their available capacity"*.
- **Technical Description §8 (operational staff) [`SRC-08`]:** *"maintain network and schedules, manage ticket information and disruptions"*.

### Actors, Inputs, Outputs, and External Dependencies
- **Actors:** `Operational staff` (`roleGuard('Staff')` + JWT `Staff` role).
- **Inputs:** Stop forms (`Code`, `Name`), Line forms (`Code`, `Name`, ordered `StopIds[]`, `DefaultCapacity`), Schedule forms (`ServiceDayType`, trips with stop times `HH:mm` and optional `CapacityOverride`).
- **Outputs:** `POST`/`PUT`/`DELETE` calls to `/api/v1/stops`, `/api/v1/lines`, `/api/v1/lines/{lineId}/schedules`; inline field-specific error messages (`400`, `409`), confirmation states, and updated lists.
- **External components / interfaces:** `metro-core` via Nginx `/api/` proxy. Client validation provides UX feedback only; `metro-core` remains authoritative (`Principles #1`, `#2`, `#3`).

### Scope and Boundaries
- **In scope:** Staff stops manager, ordered line builder (move stop up/down, deactivate), schedule & trip stop-time editor, capacity controls, field-level error rendering (`FR-OPS-01..03`, `FR-OCC-04`, `NFR-SEC-02`).
- **Out of scope:** Public anonymous consultation (`network-consultation`), schedule change event publishing (`metro-core` `disruptions`), fleet/driver management (`docs/spec/requirements.md` §7).

## 2. Requirements (EARS + Origin, ISO/IEC/IEEE 29148)

| ID | Statement (EARS) | Source | Origin | Pri |
| --- | --- | --- | :---: | :---: |
| `FR-OPS-01` | While authenticated as `Staff`, the web app shall provide screens to create, edit, and deactivate stops and lines, allowing staff to define and reorder a line's ordered stop sequence. | SRC-01, SRC-08 | S | Must |
| `FR-OPS-02` | While authenticated as `Staff`, the web app shall provide a schedule editor per active line and `ServiceDayType` (`Weekday`, `Saturday`, `Sunday` per proposed `NC-D2` / `A-01`) to add and edit trips and expected times at every stop on the line. | SRC-01, SRC-08 | S | Must |
| `FR-OPS-03` | If staff enter fewer than two distinct stops on a line or non-increasing stop times on a trip, then the web app shall highlight the invalid field (and render any `400 Bad Request` field error returned by `metro-core`) without losing form edits. | SRC-01 | D | Should |
| `FR-OCC-04` | While authenticated as `Staff`, the web app shall let staff enter a positive integer `DefaultCapacity` per line and an optional positive integer `CapacityOverride` per trip template. | SRC-06 | D + T (A-03) | Should |
| `NFR-SEC-02` | All `/staff/network/*` routes shall be guarded by `roleGuard('Staff')`; any backend `401`/`403` response shall redirect or render an access-denied notice. | SRC-08 | D + T (ADR-003) | Must |

## 3. Acceptance Scenarios (Given / When / Then)

```gherkin
Scenario: WEB-OPS-S1 — Staff creates a 5-stop ordered line with default capacity (FR-OPS-01, FR-OCC-04)
  Given an authenticated Staff user on "/staff/network/lines"
  When Staff enters code "L1", name "Line 1", defaultCapacity 50, selects ordered stops [S1, S2, S3, S4, S5], and submits
  Then NetworkAdminApi sends POST /api/v1/lines with exact stop order and defaultCapacity 50
  And on 201 Created the new line appears in the staff lines table

Scenario: WEB-OPS-S2 — Invalid line (<2 stops) or non-increasing trip times shows field-level error (FR-OPS-02, FR-OPS-03)
  Given Staff enters only 1 stop on a line or enters trip times [S1: 09:00, S2: 09:15, S3: 09:10]
  When validation runs or metro-core responds 400 Bad Request naming StopIds or StopTimes
  Then the form highlights the offending field with the clear English error message and preserves user inputs

Scenario: WEB-OPS-S3 — Trip capacity override input is optional and validated positive (FR-OCC-04)
  Given Staff edits trip template T1 on line L1 (defaultCapacity 50)
  When Staff sets capacityOverride to 30 and saves
  Then the request sends capacityOverride = 30
  When Staff leaves capacityOverride blank
  Then the request sends capacityOverride = null

Scenario: WEB-OPS-S4 — Passenger cannot open /staff/network/* screens (NFR-SEC-02)
  Given an authenticated Passenger user
  When the Passenger navigates to "/staff/network/lines" or "/staff/network/stops"
  Then roleGuard("Staff") blocks navigation and redirects away from staff pages
```

## 4. Assumptions, Team Decisions, and Open Questions

| ID | Type | Statement | Reason | Status |
| --- | --- | --- | --- | --- |
| `OPS-D1` | Cross-repo Decision | UI uses a "Deactivate" confirmation action (soft delete, never permanent removal) matching `metro-core`. | Preserves historical referential integrity (`FR-HIS-02`). | Accepted 2026-12-03 (as proposed) |
| `NC-D2` | Cross-repo Open Question | Confirms exact `ServiceDayType` options shown in the schedule dropdown (`Weekday`, `Saturday`, `Sunday`, or optional `Holiday` per `A-01`). | Dropdown options must match backend enum exactly. | Accepted 2026-12-03: Weekday, Saturday, Sunday; holidays use their calendar day (no holiday table) |
| `OPS-A1` | Cross-repo Open Question | Confirms whether `DefaultCapacity` is a required numeric field (`>= 1`) in the line creation form or optional with backend default. | Form required-field validation must match backend rule. | Accepted 2026-12-03: `DefaultCapacity > 0` required on line creation |
