# Feature Design — `disruptions` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/disruptions/`
- **Traces to:** `FR-DIS-01`, `FR-DIS-02`, `FR-DIS-03`, `FR-NET-04`, `FR-OPS-04`, `NFR-SEC-02`

## 1. Architecture, Models, and Component Responsibilities

- **Models (`src/app/disruptions/disruption.models.ts`):**
  - `DisruptionType = 'Delay' | 'Cancellation' | 'Diversion' | 'Other'`
  - `DisruptionScope = 'Line' | 'Stop' | 'Trip' | 'PeriodOnLine'`
  - `DisruptionDto`, `CreateDisruptionRequest`, `UpdateDisruptionRequest` (using `affectedStopIds: string[]` and ISO-8601 UTC `startsAtUtc`/`endsAtUtc`).
- **Data Access (`src/app/disruptions/disruptions.api.ts`):**
  - `listActive()` (`GET /api/v1/disruptions/active` — anonymous), `create()`, `update()`, `close()` (Staff JWT).
- **Shared Public Overlay Components (`src/app/disruptions/components/`):**
  - `ActiveDisruptionsBanner`: standalone signal-input widget rendered on `/network` pages.
  - `TripDisruptionBadge`: renders `Cancelled`, `+N min` delay, and `Skipped` stop badges directly from `metro-core` consultation DTOs (`FR-NET-04`) — zero client-side delay recalculation (`Principles #2`).
- **Staff Pages (`src/app/ops/disruptions/`):**
  - `StaffDisruptionsPage` (`/staff/disruptions`): lists active disruptions with Edit and Close actions.
  - `DisruptionFormPage` (`/staff/disruptions/new`, `/staff/disruptions/:id/edit`): reactive Signal Form dynamically showing target controls per `scope()` and `delayMinutes` strictly when `type() === 'Delay'`.

## 2. Interfaces, Cross-Boundary Interactions, and Sequence

| Boundary | Interaction Type | Protocol / Contract (`CON-ARC-04`) | Failure Case & Handling |
| --- | :---: | --- | --- |
| Browser -> Nginx `/api/` -> `metro-core` (`/api/v1/disruptions*`) | Synchronous | HTTP/JSON (`OpenAPI v1`) | `400` -> field validation errors (`StartsAtUtc < EndsAtUtc`, `DelayMinutes > 0`, scope targets); `409` on double-close -> toast + reload; `401`/`403` -> auth guard/redirect. |

```mermaid
sequenceDiagram
    participant S as Staff (Browser)
    participant FORM as DisruptionFormPage
    participant API as metro-core (/api/v1/disruptions)
    participant PUB as Network / TripDetailPage

    S->>FORM: Register 10-min Delay on Trip T1
    FORM->>API: POST /api/v1/disruptions (Staff JWT)
    API-->>FORM: 201 Created (Disruption + Outbox committed)
    PUB->>API: GET /api/v1/trips/{T1}/{date}
    API-->>PUB: Trip DTO with DelayMinutes=10 & shifted stop times
    PUB-->>PUB: TripDisruptionBadge renders "+10 min" & adjusted times
```

## 3. Design Decisions, Alternatives Considered, Assumptions, and Unresolved Questions

| Decision Area | Chosen Design | Alternative Considered | Rationale | Status |
| --- | --- | --- | --- | --- |
| Overlay calculation | Render server-adjusted times & flags verbatim from `metro-core` | Fetch raw schedules + raw disruptions and merge in browser | Keeps `metro-core` single source of truth (`Principles #1`, `#2`) and avoids client precedence bugs | Confirmed (`Principles #2`) |
| Multi-stop Diversion (`DIS-D1`) | Multi-select stop chips (`affectedStopIds[]`) | Single stop dropdown | Supports plural *"skipped stops marked"* (`FR-NET-04`) | Proposed — pending team review |
| Notification helper banner (`Q-03`, `Q-04`) | Deferred to `WEB-DIS-T05` until thresholds confirmed | Hardcode "notifies if >= 5 min" copy now | Avoids showing unconfirmed business rules in UI | Unresolved (`Q-03`, `Q-04`) |

## 4. Failure Handling, Security, and Consistency Considerations

- **Accessibility:** Status badges use text labels (`Cancelled`, `Delayed +10 min`, `Skipped`) alongside color so meaning is never color-only (`Principles #9`).
- **Role protection:** `/staff/disruptions*` guarded by `roleGuard('Staff')`; `/api/v1/disruptions/active` works anonymously (`D-04`).
