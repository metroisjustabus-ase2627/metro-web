# Feature Specification — `disruptions` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/disruptions/`
- **Parent system spec:** `docs/spec/requirements.md` v2 (`FR-DIS-01`, `FR-DIS-02`, `FR-DIS-03`, `FR-NET-04`, `FR-OPS-04`, `NFR-SEC-02`; assumption `A-04`; open questions `Q-03`, `Q-04`)
- **Related ADRs:** `docs/adr/ADR-001-distributed-architecture-and-communication.md`, `docs/adr/ADR-002-transactional-outbox-and-idempotency.md`, `docs/adr/ADR-003-canonical-roles-and-authorization.md`
- **Status:** Approved 2026-12-03 — team sign-off: proposals by Pepe and Daniel accepted by Filippo (majority of the team); see `.ai/sdd/decision-log.md`

## 1. Feature Description, User Stories, and Context

Provides Operational staff with `/staff/disruptions` screens to register, update, and close disruptions (delay, cancellation, diversion, other across all 4 scopes), and overlays active disruption indicators (cancelled badges, shifted times, skipped stops, active alerts banner) onto public `network-consultation` screens (`FR-NET-04`).

### User Stories
- **US-WEB-DIS-01:** As **Operational staff**, I want a structured disruption form adapting target fields to the selected scope (`Line`, `Stop`, `Trip`, `PeriodOnLine`) and requiring `DelayMinutes > 0` for delays, plus edit/close controls, so that incidents are published accurately.
- **US-WEB-DIS-02:** As a **Visitor** or **Passenger**, I want cancelled trips marked, delayed stop times adjusted with the delay badge, skipped stops flagged, and active disruption alerts shown when browsing lines, stops, and trips, so that I see live operational changes.
- **US-WEB-DIS-03:** As **Operational staff**, I want clear confirmation after registering, updating, or closing a disruption (even when the notification broker is temporarily offline) that the disruption is live on public consultation.

### Supporting Project Statement Passages (`v1.1`, 2026-11-17)
- **Technical Description §2 (consultation) [`SRC-02`]:** *"consider known changes to normal operation"*.
- **Technical Description §3 (disruptions) [`SRC-03`]:** trips *"delayed, cancelled, diverted"*; may affect *"a complete line, individual stops, particular trips, or periods"*.
- **Technical Description §8 (operational staff) [`SRC-08`]:** *"manage disruptions; changes may result in notifications"*.
- **Technical Description §9 (lifecycles) [`SRC-09`]:** *"Historical information may be relevant for understanding previous system activity"*.

### Actors, Inputs, Outputs, and External Dependencies
- **Actors:** `Operational staff` (create/edit/close disruptions under `roleGuard('Staff')`), `Visitor` / `Passenger` (view active disruptions & consultation overlays anonymously).
- **Inputs:** Disruption type (`Delay`, `Cancellation`, `Diversion`, `Other`), scope (`Line`, `Stop`, `Trip`, `PeriodOnLine`), target IDs (`TargetLineId`, `AffectedStopIds[]`, `TargetTripTemplateId`, `TargetDate`), `StartsAt` / `EndsAt` (picked in `Europe/Lisbon` local time and serialized to ISO-8601 UTC per `A-04`), optional `DelayMinutes`, `Description`.
- **Outputs:** Requests to `GET /api/v1/disruptions/active`, `POST /api/v1/disruptions`, `PUT /api/v1/disruptions/{id}`, `POST /api/v1/disruptions/{id}/close`; visual cancelled/delayed/skipped badges on `network-consultation` pages.
- **External components / interfaces:** `metro-core` via Nginx `/api/` proxy (never touches RabbitMQ directly).

### Scope and Boundaries
- **In scope:** Staff disruption CRUD & close UI, scope-adaptive Signal Form, active disruptions public banner/list, consultation disruption overlays (`IsCancelled`, adjusted times + `+N min` badge, `IsSkipped` stop badges), and `Staff` route guard (`FR-DIS-01..03`, `FR-NET-04`, `FR-OPS-04` UI feedback, `NFR-SEC-02`).
- **Out of scope:** Automatic GPS delay detection (`docs/spec/requirements.md` §7), computing delay precedence client-side (`metro-core` `DisruptionOverlayService` is authoritative), notification inbox (`subscriptions-notifications`).

## 2. Requirements (EARS + Origin, ISO/IEC/IEEE 29148)

| ID | Statement (EARS) | Source | Origin | Pri |
| --- | --- | --- | :---: | :---: |
| `FR-DIS-01` | While authenticated as `Staff`, the web app shall provide a disruption form supporting all 4 types (`Delay`, `Cancellation`, `Diversion`, `Other`) and 4 scopes (`Line`, `Stop`, `Trip`, `PeriodOnLine`), serializing `Europe/Lisbon` date-times (`A-04`) to ISO-8601 UTC (`StartsAtUtc < EndsAtUtc`) and submitting `POST /api/v1/disruptions`. | SRC-03, SRC-08 | S | Must |
| `FR-DIS-02` | While authenticated as `Staff`, the web app shall let staff edit active disruptions (`PUT /api/v1/disruptions/{id}`) and close them (`POST /api/v1/disruptions/{id}/close`), removing closed disruptions from the active list and handling `409 Conflict` if already closed. | SRC-03, SRC-09 | S + D | Must |
| `FR-DIS-03` | Where `Type` is `Delay`, the disruption form shall show and require a positive integer `DelayMinutes > 0`; where `Type` is not `Delay`, the field shall be hidden and omitted (`null`). | SRC-03 | D | Should |
| `FR-NET-04` | When consultation responses include active disruptions from `metro-core`, the public network screens shall clearly mark cancelled trips (`Cancelled` badge), display adjusted stop times with the delay badge (`+N min`), and mark diverted/skipped stops (`Skipped` badge). | SRC-02, SRC-03 | S | Must |
| `FR-OPS-04` | When staff save or close a disruption (or edit a future-affecting schedule in `network-maintenance`), the UI shall confirm that the change was saved by `metro-core` for downstream subscriber notification without blocking on asynchronous delivery. | SRC-08, SRC-12 | S + D | Must |
| `NFR-SEC-02` | All `/staff/disruptions*` routes shall require `roleGuard('Staff')`, while the public active-disruptions feed (`GET /api/v1/disruptions/active`) shall remain accessible anonymously (`D-04`). | SRC-08 | D + T (ADR-003, D-04) | Must |

## 3. Acceptance Scenarios (Given / When / Then)

```gherkin
Scenario: WEB-DIS-S1 — Disruption form adapts fields to scope and DelayMinutes rule (FR-DIS-01, FR-DIS-03)
  Given an authenticated Staff user on "/staff/disruptions/new"
  When Staff selects Type "Delay" and Scope "Trip"
  Then target trip/date selectors and a required DelayMinutes (> 0) input are shown
  When Staff switches Type to "Diversion"
  Then DelayMinutes hides and multi-stop AffectedStopIds selector is shown

Scenario: WEB-DIS-S2 — Public consultation renders cancelled trips, delayed times, and skipped stops (FR-NET-04)
  Given GET /api/v1/trips/{T1}/2026-11-30 returns IsCancelled = true on T1
  And GET /api/v1/trips/{T2}/2026-11-30 returns DelayMinutes = 10 and Stop S2 IsSkipped = true
  When a Visitor opens those trip details
  Then T1 displays a prominent "Cancelled" badge and disruption description
  And T2 displays "+10 min" adjusted times and marks S2 as "Skipped"

Scenario: WEB-DIS-S3 — Closing a disruption updates active view and handles 409 conflict (FR-DIS-02, FR-OPS-04)
  Given active disruption D1 in "/staff/disruptions"
  When Staff clicks "Close" and confirms
  Then DisruptionsApi sends POST /api/v1/disruptions/{D1}/close and removes D1 from the active list
  When metro-core returns 409 Conflict (already closed by another staff member)
  Then the UI shows an informative English notice and refreshes the list

Scenario: WEB-DIS-S4 — Passenger cannot open /staff/disruptions (NFR-SEC-02)
  Given an authenticated Passenger user
  When the Passenger navigates to "/staff/disruptions"
  Then roleGuard("Staff") denies navigation while anonymous GET /api/v1/disruptions/active remains visible on "/network"
```

## 4. Assumptions, Team Decisions, and Open Questions

| ID | Type | Statement | Reason | Status |
| --- | --- | --- | --- | --- |
| `A-04` | Assumption | Date-time inputs are entered in `Europe/Lisbon` local time and converted to ISO-8601 UTC strings before sending to `metro-core`. | Matches backend `timestamptz` UTC contract and system assumption `A-04`. | From v2 |
| `DIS-D1` | Cross-repo Decision | `Diversion` uses a multi-stop picker (`AffectedStopIds[]`) so multiple skipped stops can be selected and rendered (`FR-NET-04`). | Aligns with `metro-core` `DisruptionAffectedStop` model. | Accepted 2026-12-03 (as proposed) |
| `Q-03` / `Q-04` | Cross-repo Open Questions | Notification threshold (`>= 5` min delay update) and schedule-change horizon (`7` days) determine the helper copy shown to staff on whether an edit will notify passengers. | Avoids displaying misleading notification guarantees before team decides `Q-03`/`Q-04`. | Accepted 2026-12-03: notify on creation, delay change >= 5 min, and closing (Q-03); schedule changes notify trips in the next 7 days (Q-04) |
