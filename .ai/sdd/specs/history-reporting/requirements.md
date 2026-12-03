# Feature Specification — `history-reporting` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/history-reporting/`
- **Parent system spec:** `docs/spec/requirements.md` v2 (`FR-HIS-01`, `FR-HIS-02`, `FR-HIS-03`, `NFR-DATA-01`, `NFR-SEC-02`; open question `Q-02`)
- **Related ADRs:** `docs/adr/ADR-003-canonical-roles-and-authorization.md`, `docs/adr/ADR-004-vm-deployment-and-ci-cde-cd-separation.md`
- **Status:** Approved 2026-12-03 — team sign-off: proposals by Pepe and Daniel accepted by Filippo (majority of the team); see `.ai/sdd/decision-log.md`

## 1. Feature Description, User Stories, and Context

Provides Operational staff (`/staff/history`) with period-filtered reporting screens over ticket usage and validation activity (`AcceptedCount`, `RejectedCount`, reason breakdown), closed disruptions, issued tickets, and sent notifications, plus historical timetable display respecting effective-date schedule versions (`FR-HIS-03`).

### User Stories
- **US-WEB-HIS-01:** As **Operational staff**, I want a validation-activity report screen with date-range (`From <= To`), line, trip, and ticket-type filters displaying accepted and rejected counts by reason, so that I can monitor system usage.
- **US-WEB-HIS-02:** As **Operational staff**, I want paginated history tabs for closed disruptions, issued tickets, and sent notifications over any valid period, where a notification-service outage degrades only the Notifications tab (`NFR-AV-02`).
- **US-WEB-HIS-03:** As **Operational staff**, I want past-date schedule consultations to display the historical schedule version in force on that date without being overwritten by newer schedule updates (`FR-HIS-03`).

### Supporting Project Statement Passages (`v1.1`, 2026-11-17)
- **Technical Description §5 (validation) [`SRC-05`]:** staff *"obtain information about ticket usage"*.
- **Technical Description §8 (operational staff) [`SRC-08`]:** operational staff reporting access.
- **Technical Description §9 (lifecycles) [`SRC-09`]:** *"Historical information may be relevant for understanding previous system activity"*.
- **Deployment and Infrastructure [`SRC-15`]:** *"persistent data"* across deployments.

### Actors, Inputs, Outputs, and External Dependencies
- **Actors:** `Operational staff` (`roleGuard('Staff')`).
- **Inputs:** Date range (`from`, `to` with `from <= to` and span `<= 366` days per `HIS-D3`), optional filters (`lineId`, `tripTemplateId`, `ticketTypeId`), pagination (`page`, `pageSize`).
- **Outputs:** `GET /api/v1/staff/history/validations`, `/disruptions`, `/tickets` (`metro-core`) and `/notifications` (`Metro.Notifications`, pending `Q-02`); summary KPI cards, rejection-reason table, paginated history tables, `400` date-range error banner.
- **External components / interfaces:** `metro-core` and (pending `Q-02`) `Metro.Notifications` via Nginx reverse proxy.

### Scope and Boundaries
- **In scope:** Staff validation analytics screen (`FR-HIS-01`), Staff disruption/ticket/notification archive tabs (`FR-HIS-02`), historical date support in consultation/history (`FR-HIS-03`), post-redeploy data visibility E2E (`NFR-DATA-01`), and `Staff` route guard (`NFR-SEC-02`).
- **Out of scope:** GDPR export/erasure tools (`docs/spec/requirements.md` §7), passenger access to operational analytics (`NFR-SEC-02`).

## 2. Requirements (EARS + Origin, ISO/IEC/IEEE 29148)

| ID | Statement (EARS) | Source | Origin | Pri |
| --- | --- | --- | :---: | :---: |
| `FR-HIS-01` | While authenticated as `Staff`, `/staff/history/validations` shall let staff filter by date interval (`From <= To`), `LineId`, `TripTemplateId`, and `TicketTypeId`, displaying `AcceptedCount`, `RejectedCount`, and counts per rejection `ReasonCode`; if `From > To`, then the form shall show an inline validation error (and render `400 Bad Request` cleanly). | SRC-05 | S | Must |
| `FR-HIS-02` | While authenticated as `Staff`, `/staff/history` shall provide paginated tabs querying closed disruptions (`GET /api/v1/staff/history/disruptions`), issued tickets (`GET /api/v1/staff/history/tickets`), and sent notifications (`GET /api/v1/staff/history/notifications`, pending `Q-02`) by period. | SRC-09 | S | Must |
| `FR-HIS-03` | When staff or users query a past calendar date in history or network consultation, the UI shall display the historical schedule version returned by `metro-core` without client-side caching overwriting past dates with newer schedules. | SRC-09 | D | Should |
| `NFR-DATA-01` | Cross-repo E2E verification: after backend/database container recreation (without dropping volumes), reloading `/staff/history` shall render identical historical counts and records. | SRC-09, SRC-15 | S + T | Must |
| `NFR-SEC-02` | All `/staff/history*` routes shall require `roleGuard('Staff')`; any `401`/`403` backend response shall redirect or render access denied. | SRC-08 | D + T (ADR-003) | Must |

## 3. Acceptance Scenarios (Given / When / Then)

```gherkin
Scenario: WEB-HIS-S1 — Staff filters validation report by period and line (FR-HIS-01)
  Given an authenticated Staff user on "/staff/history/validations"
  When Staff selects from = "2026-11-01", to = "2026-11-30", line = L1 and clicks "Apply"
  Then HistoryApi requests GET /api/v1/staff/history/validations?from=2026-11-01&to=2026-11-30&lineId={L1}
  And the report renders AcceptedCount, RejectedCount, and the rejection-reason breakdown table

Scenario: WEB-HIS-S2 — Inverted date range shows inline error before/on 400 (FR-HIS-01, NFR-SEC-02)
  Given Staff enters from = "2026-11-30" and to = "2026-11-01"
  Then the filter form displays "Start date must be on or before end date" and disables invalid submission
  Given an authenticated Passenger navigates to "/staff/history"
  Then roleGuard("Staff") blocks access and redirects away

Scenario: WEB-HIS-S3 — Closed disruptions, issued tickets, and sent notifications tabs work with degraded isolation (FR-HIS-02, FR-HIS-03)
  Given Staff opens "/staff/history" tabs for disruptions, tickets, and notifications
  When disruptions and tickets return 200 OK while notifications history returns 503
  Then closed disruptions and issued tickets render normally with pagination
  And only the Sent Notifications tab displays a degraded-mode unavailable notice
```

## 4. Assumptions, Team Decisions, and Open Questions

| ID | Type | Statement | Reason | Status |
| --- | --- | --- | --- | --- |
| `HIS-D2` | Cross-repo Decision | Sent notifications tab calls `Metro.Notifications` directly (via Nginx proxy) so a notification outage never blocks core validation/disruption/ticket history (`NFR-AV-01`, `NFR-AV-02`). | Matches `metro-core` `HIS-D2`. | Accepted 2026-12-03 (as proposed) |
| `HIS-D3` | Cross-repo Decision | Date-range filter enforces `From <= To`, max `366` days, and pagination (`pageSize <= 100`). | Matches `metro-core` FluentValidation guardrails. | Accepted 2026-12-03 (as proposed) |
| `Q-02` | Cross-repo Open Question | Host/proxy path for `GET /api/v1/staff/history/notifications` depends on `Q-02`. | Prevents wiring the Notifications History tab against an unconfirmed endpoint. | Accepted 2026-12-03: `Metro.Notifications` owns subscriptions and notifications |
