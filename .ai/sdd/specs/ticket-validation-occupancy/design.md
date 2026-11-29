# Feature Design — `ticket-validation-occupancy` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/ticket-validation-occupancy/`
- **Traces to:** `FR-VAL-01..04`, `FR-OCC-01..03`, `NFR-SEC-02`, `ADR-002`, `D-02`, `D-03`, `D-05`

## 1. Architecture, Models, and Component Responsibilities

- **Models (`src/app/validations/validation.models.ts`):**
  - `RejectionReasonCode = 'unknown_ticket' | 'expired' | 'exhausted' | 'not_yet_valid' | 'trip_cancelled'`
  - `OccupancyLevel = 'Low' | 'Medium' | 'High' | 'Full'`
  - `ValidateTicketRequest`, `ValidateTicketResponse`, `StaffTripOccupancyDto`.
- **Data Access (`src/app/validations/validations.api.ts`):**
  - `validateTicket(req)` (`POST /api/v1/validations`), `getStaffTripOccupancy(tripTemplateId, date)` (`GET /api/v1/staff/trips/:tripTemplateId/:date/occupancy`).
- **Shared Public Component (`src/app/validations/occupancy-level-badge.component.ts`):**
  - Standalone signal-input badge wired into `network-consultation` (`LineSchedulePage`, `TripDetailPage`) displaying only `Low`/`Medium`/`High`/`Full` (`FR-OCC-03`).
- **Staff Pages (`src/app/ops/validations/`):**
  - `SimulatedValidatorPage` (`/staff/validator`): Signal Form with ticket ID input, line/date/trip pickers, timestamp input (defaults to current UTC time), submit button, and accessible live-region result card mapping all 5 `RejectionReasonCode` values + duplicate notice.
  - `StaffOccupancyPage` (`/staff/occupancy`): line + date selector fetching exact `Capacity`, `Occupancy`, `AvailableCapacity` with manual refresh button.

## 2. Interfaces, Cross-Boundary Interactions, and Sequence

| Boundary | Interaction Type | Protocol / Contract (`CON-ARC-04`) | Failure Case & Handling |
| --- | :---: | --- | --- |
| Browser -> Nginx `/api/` -> `metro-core` (`/api/v1/validations`, `/api/v1/staff/trips/*/occupancy`) | Synchronous | HTTP/JSON (`OpenAPI v1`, Staff JWT) | Business rejection arrives as `200 OK {accepted: false, reasonCode}` -> red rejected card; `400`/`404` -> form error; `401`/`403` -> auth guard/redirect; network timeout (`<= 5s`) -> safe retry (idempotent per `FR-VAL-04`). |

```mermaid
sequenceDiagram
    participant S as Staff / Simulated Validator
    participant UI as SimulatedValidatorPage
    participant API as metro-core (/api/v1/validations)

    S->>UI: Submit (TicketId, TripId, Date, TimestampUtc)
    UI->>API: POST /api/v1/validations (Staff JWT)
    alt Accepted (new or duplicate)
        API-->>UI: 200 OK {accepted: true, duplicate, remainingJourneys}
        UI-->>S: Green Accepted / Info Duplicate card
    else Rejected (FR-VAL-03)
        API-->>UI: 200 OK {accepted: false, reasonCode}
        UI-->>S: Red Rejected card with exact reasonCode & explanation
    end
```

## 3. Design Decisions, Alternatives Considered, Assumptions, and Unresolved Questions

| Decision Area | Chosen Design | Alternative Considered | Rationale | Status |
| --- | --- | --- | --- | --- |
| Occupancy level computation | Render `OccupancyLevel` directly from `metro-core` | Compute percentages in Angular from raw occupancy | Prevents leaking exact headcount integers into public browser payloads (`FR-OCC-03`, `Principles #2`) | Confirmed (`D-05`) |
| Validator route auth (`VAL-D2`) | `roleGuard('Staff')` on `/staff/validator` | Public unauthenticated validator route | Matches `metro-core` `[Authorize("Staff")]` and prevents tampering | Proposed — pending team review |
| First-use pass expiry banner (`Q-01`) | Deferred to `WEB-VAL-T05` | Assume expiry always pre-populated | Respects unresolved `Q-01` | Unresolved (`Q-01`, blocks `WEB-VAL-T05`) |

## 4. Failure Handling, Security, and Consistency Considerations

- **Safe retries (`FR-VAL-04`):** Because `metro-core` enforces `(TicketId, TripTemplateId, TripDate)` uniqueness, retrying a timed-out validation request from the UI never double-consumes a journey.
- **Accessibility:** Accepted, duplicate, and rejected states use explicit icons, text headings, and `role="status"` / `role="alert"` live regions (`Principles #9`).
