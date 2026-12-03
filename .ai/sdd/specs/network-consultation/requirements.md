# Feature Specification — `network-consultation` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/network-consultation/`
- **Parent system spec:** `docs/spec/requirements.md` v2 (`FR-NET-01`, `FR-NET-02`, `FR-NET-03`, `NFR-AV-01`; decisions `D-04`, `A-01`, `A-04`)
- **Related ADRs:** `docs/adr/ADR-001-distributed-architecture-and-communication.md`, `docs/adr/ADR-004-vm-deployment-and-ci-cde-cd-separation.md`
- **Status:** Approved 2026-12-03 — team sign-off: proposals by Pepe and Daniel accepted by Filippo (majority of the team); see `.ai/sdd/decision-log.md`

## 1. Feature Description, User Stories, and Context

Public, anonymous, read-only Angular screens allowing visitors and passengers to browse active bus lines and ordered stops, query scheduled trips by line or stop for a selected calendar date, and inspect full trip timetables without logging in (`D-04`).

### User Stories
- **US-WEB-NET-01:** As a **Visitor** or **Passenger**, I want to open the public Network page without signing in and see all active lines with their ordered stops, so that I can explore routes immediately.
- **US-WEB-NET-02:** As a **Visitor** or **Passenger**, I want to pick a line or stop and a calendar date (`Europe/Lisbon`) to see the scheduled trips running that day in chronological order, so that I can plan my journey.
- **US-WEB-NET-03:** As a **Visitor** or **Passenger**, I want to click a scheduled trip and view its complete ordered stop timetable, even if notifications or RabbitMQ are unavailable.

### Supporting Project Statement Passages (`v1.1`, 2026-11-17)
- **Technical Description §1 (network) [`SRC-01`]:** *"A line defines an ordered sequence of stops"*; schedules *"may vary according to the day of the week"*.
- **Technical Description §2 (consultation) [`SRC-02`]:** *"consult the network, lines, stops, schedules, and scheduled trips"*; *"consider known changes to normal operation"*.
- **Technical Description §10 (failures) [`SRC-10`]:** failures should not make *"the entire system unavailable"*.

### Actors, Inputs, Outputs, and External Dependencies
- **Actors:** `Visitor` (anonymous), `Passenger`, `Operational staff`.
- **Inputs:** Selected line (`lineId`), stop (`stopId`), date picker (`YYYY-MM-DD`, defaults to today in `Europe/Lisbon`), selected trip (`tripTemplateId`, `date`).
- **Outputs:** Relative HTTP GET requests (`/api/v1/lines`, `/api/v1/lines/{lineId}/trips?date=...`, `/api/v1/stops/{stopId}/trips?date=...`, `/api/v1/trips/{tripTemplateId}/{date}`); accessible list, timetable, empty, loading, and `400`/`404` states.
- **External components / interfaces:** `metro-core` via Nginx `/api/` proxy (zero dependency on `Metro.Notifications` or `RabbitMQ` per `NFR-AV-01`).

### Scope and Boundaries
- **In scope:** Anonymous public routes (`/network`, `/network/lines/:lineId`, `/network/stops/:stopId`, `/network/trips/:tripTemplateId/:date`), `NetworkApi` + `httpResource` signal queries, empty/loading/error UX, and reserved slots for disruption badges (`disruptions`) and passenger occupancy levels (`ticket-validation-occupancy`).
- **Out of scope:** Line/stop/schedule mutations (`network-maintenance`), route/transfer journey planning, live GPS tracking (`docs/spec/requirements.md` §7), computing service-day schedules client-side (`Principles #1`, `#2`).

## 2. Requirements (EARS + Origin, ISO/IEC/IEEE 29148)

| ID | Statement (EARS) | Source | Origin | Pri |
| --- | --- | --- | :---: | :---: |
| `FR-NET-01` | Without requiring authentication (`D-04`), the web app shall display all active lines returned by `GET /api/v1/lines` and render each line's stops in the exact `OrderIndex` order returned by `metro-core`. | SRC-01, SRC-02 | S + T (D-04) | Must |
| `FR-NET-02` | When a user selects a line or a stop and a valid calendar date (`YYYY-MM-DD`), the web app shall query `GET /api/v1/lines/{lineId}/trips?date=...` or `GET /api/v1/stops/{stopId}/trips?date=...` and display scheduled trips ordered chronologically with expected times. | SRC-01, SRC-02 | S | Must |
| `FR-NET-03` | When a user selects a scheduled trip, the web app shall query `GET /api/v1/trips/{tripTemplateId}/{date}` and display the line, date, and every stop with its expected time in stop order. | SRC-02 | S | Must |
| `NFR-AV-01` | While `Metro.Notifications` or `RabbitMQ` is unavailable, all public network consultation routes shall load and render normally without displaying unrelated notification errors (`Principles #4`). | SRC-10 | S | Must |

## 3. Acceptance Scenarios (Given / When / Then)

```gherkin
Scenario: WEB-NET-S1 — Anonymous visitor views active lines with ordered stops (FR-NET-01)
  Given an unauthenticated Visitor opens "/network"
  When GET /api/v1/lines returns L1 (stops A, B, C) and L2 (stops D, B, E)
  Then the page renders L1 and L2 without prompting for login
  And L1 displays stops A -> B -> C in exact order

Scenario: WEB-NET-S2 — Selecting a line or stop and calendar date updates scheduled trips (FR-NET-02)
  Given a user on "/network/lines/{L1}" selects date "2026-11-30"
  When GET /api/v1/lines/{L1}/trips?date=2026-11-30 returns trips at 08:00 and 09:00
  Then both trips render in departure order with their stop times
  When the user switches to "/network/stops/{B}" on "2026-11-30"
  Then GET /api/v1/stops/{B}/trips?date=2026-11-30 renders all lines serving B ordered by arrival time

Scenario: WEB-NET-S3 — Trip detail renders full timetable and handles 404/400 gracefully (FR-NET-03)
  Given a user navigates to "/network/trips/{T1}/2026-11-30"
  When GET /api/v1/trips/{T1}/2026-11-30 returns 200 OK
  Then the page renders line, date, and ordered stops with times
  When metro-core returns 404 Not Found for an inactive or unknown item
  Then the page renders a clear "Not found" state with a link back to "/network"

Scenario: WEB-NET-S4 — Consultation works unaffected when notifications service is down (NFR-AV-01)
  Given Metro.Notifications is stopped
  When a Visitor navigates to "/network" and opens trip T1
  Then lines, schedules, and trip details render with zero error banners
```

## 4. Assumptions, Team Decisions, and Open Questions

| ID | Type | Statement | Reason | Status |
| --- | --- | --- | --- | --- |
| `NC-D1` | Cross-repo Decision | Scheduled trip route uses composite key `/network/trips/:tripTemplateId/:date` mirroring `metro-core` `GET /api/v1/trips/{tripTemplateId}/{date}`. | Keeps URL deep-linking and bookmarks aligned with backend contract. | Accepted 2026-12-03: trip key = (`tripTemplateId`, date), computed, not stored per day |
| `NC-Q1` | Cross-repo Open Question | Confirms inclusion of the by-stop timetable screen (`/network/stops/:stopId`). Proposed: keep (`SRC-02`). | Avoids building an endpoint/screen the backend drops. | Accepted 2026-12-03: by-stop consultation included |
| `NC-D2` / `NC-Q2` | Cross-repo Open Questions | Service day type holiday display and date-picker bounds (past dates allowed for historical consultation `FR-HIS-03`). | Date picker should not block valid past dates if `FR-HIS-03` supports them. | Accepted 2026-12-03: Weekday, Saturday, Sunday, no holiday table (NC-D2); any valid date accepted, past dates included (NC-Q2) |
