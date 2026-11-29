# Feature Design — `network-maintenance` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/network-maintenance/`
- **Traces to:** `FR-OPS-01`, `FR-OPS-02`, `FR-OPS-03`, `FR-OCC-04`, `NFR-SEC-02`

## 1. Architecture, Models, and Component Responsibilities

Follows Angular 22 standalone, Signal Forms conventions (`.ai/steering/conventions.md`):

- **Data Access (`src/app/ops/network/network-admin.api.ts`):**
  - Typed `HttpClient` calls: `createStop`, `updateStop`, `deactivateStop`, `createLine`, `updateLine`, `deactivateLine`, `upsertSchedule`, `updateTripCapacity` targeting `/api/v1/stops*`, `/api/v1/lines*`, `/api/v1/lines/:lineId/schedules`.
- **Standalone Pages (`src/app/ops/network/`):**
  - `StaffStopsPage` (`/staff/network/stops`): table + create/edit/deactivate modal or inline Signal Form.
  - `StaffLinesPage` (`/staff/network/lines`): ordered stop picker with move-up / move-down / remove controls, `DefaultCapacity` numeric input, and inline validation (`>= 2` distinct stops).
  - `StaffSchedulesPage` (`/staff/network/lines/:lineId/schedules`): `ServiceDayType` selector, trip list with stop-time rows (`HH:mm`), optional `CapacityOverride`, and strictly increasing time hint.
- **Validation & Error Mapping:**
  - Client-side Signal Forms validators provide instant UX feedback; backend `400 Bad Request` FluentValidation errors (`{ errors: { FieldName: [...] } }`) bind directly to matching form fields so server rules stay authoritative (`Principles #3`).

## 2. Interfaces, Cross-Boundary Interactions, and Sequence

| Boundary | Interaction Type | Protocol / Contract (`CON-ARC-04`) | Failure Case & Handling |
| --- | :---: | --- | --- |
| Browser -> Nginx `/api/` -> `metro-core` (`POST/PUT/DELETE` stops/lines/schedules) | Synchronous | HTTP/JSON (`OpenAPI v1`, Staff Bearer JWT) | `400` -> bind field errors inline; `401`/`403` -> auth interceptor/redirect; `409` -> duplicate stop/line code banner; `5xx`/timeout -> preserve unsaved form state with retry notice. |

```mermaid
sequenceDiagram
    participant S as Staff (Browser)
    participant UI as StaffLinesPage (Signal Form)
    participant API as metro-core (/api/v1/lines)

    S->>UI: Submit ordered stops + DefaultCapacity
    UI->>API: POST /api/v1/lines (Bearer Staff JWT)
    alt 400 Bad Request (FR-OPS-03)
        API-->>UI: {errors: {StopIds: ["..."]}}
        UI-->>S: Highlight StopIds field, keep form state
    else 201 Created
        API-->>UI: {id}
        UI-->>S: Refresh lines list & show confirmation toast
    end
```

## 3. Design Decisions, Alternatives Considered, Assumptions, and Unresolved Questions

| Decision Area | Chosen Design | Alternative Considered | Rationale | Status |
| --- | --- | --- | --- | --- |
| Stop reordering UX | Accessible Move Up / Move Down buttons (keyboard-first) | Drag-and-drop library only | Zero third-party dependency and full keyboard accessibility (`Principles #9`) | Proposed — pending team review |
| Form engine | Angular 22 Signal Forms | Template-driven `ngModel` forms | Aligns with `.ai/steering/conventions.md` and strict TypeScript typing | Proposed — pending team review |
| `OPS-A1` / `NC-D2` | Mark form tasks `Blocked` until backend confirms mandatory capacity & day types | Hardcode assumptions in UI | Prevents schema mismatch on integration | Unresolved (`OPS-A1`, `NC-D2`) |

## 4. Failure Handling, Security, and Consistency Considerations

- **Route guard + server authority:** All `/staff/network/*` routes use `canActivate: [authGuard, roleGuard('Staff')]`.
- **No lost edits on error:** Form state is cleared only after `200`/`201` confirmation from `metro-core`.
