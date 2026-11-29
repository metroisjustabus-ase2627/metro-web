# Feature Design — `network-consultation` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/network-consultation/`
- **Traces to:** `FR-NET-01`, `FR-NET-02`, `FR-NET-03`, `NFR-AV-01`, `D-04`, `CON-ARC-04`

## 1. Architecture, Models, and Component Responsibilities

Follows Angular 22 standalone, Signals-first read patterns (`.ai/steering/conventions.md`, `.ai/steering/principles.md`):

- **Models (`src/app/network/network.models.ts`):**
  - `LineDto`, `OrderedStopDto`, `ScheduledTripDetailDto`, `StopTripDto` — including optional `disruptions?` (`disruptions` feature) and `occupancyLevel?` (`ticket-validation-occupancy` feature) fields so child components render them without breaking contracts.
- **Data Access (`src/app/network/network.api.ts`):**
  - Read-only `NetworkApi` using `httpResource` / `HttpClient` against `/api/v1/lines`, `/api/v1/lines/:id/trips`, `/api/v1/stops/:id/trips`, `/api/v1/trips/:tripTemplateId/:date`.
  - Zero domain calculation in Angular: ordering, active filtering, and `ServiceDayType` resolution happen strictly in `metro-core` (`Principles #1`, `#2`).
- **Standalone Pages (`src/app/network/`):**
  - `NetworkLinesPage` (`/network`): lists active lines with expandable/inline ordered stop badges (`@for` + `@if`).
  - `LineSchedulePage` (`/network/lines/:lineId`): date signal + trip cards linking to trip detail.
  - `StopSchedulePage` (`/network/stops/:stopId`): date signal + merged arrivals across lines.
  - `TripDetailPage` (`/network/trips/:tripTemplateId/:date`): stop-by-stop timeline with extension slots for cancelled/delayed/skipped markers (`FR-NET-04`) and passenger occupancy pill (`FR-OCC-03`).

## 2. Interfaces, Cross-Boundary Interactions, and Sequence

| Boundary | Interaction Type | Protocol / Contract (`CON-ARC-04`) | Failure Case & Handling |
| --- | :---: | --- | --- |
| Browser -> Nginx `/api/` -> `metro-core` | Synchronous | HTTP/JSON (`OpenAPI v1`, anonymous) | `400` -> invalid date hint; `404` -> friendly Not Found view with navigation back; `5xx`/timeout (`<= 5s`) -> retry button with error alert. Zero call to `Metro.Notifications`. |

```mermaid
sequenceDiagram
    participant V as Visitor (Browser)
    participant UI as LineSchedulePage (httpResource)
    participant NGX as Nginx (/api/)
    participant API as metro-core

    V->>UI: Open /network/lines/{L1}, select date 2026-11-30
    UI->>NGX: GET /api/v1/lines/{L1}/trips?date=2026-11-30
    NGX->>API: Proxy request
    alt 200 OK
        API-->>UI: ScheduledTripDetailDto[]
        UI-->>V: Render ordered trips and stop times
    else 404 Not Found
        API-->>UI: 404 ProblemDetails
        UI-->>V: Render "Line not found or inactive" state
    end
```

## 3. Design Decisions, Alternatives Considered, Assumptions, and Unresolved Questions

| Decision Area | Chosen Design | Alternative Considered | Rationale | Status |
| --- | --- | --- | --- | --- |
| Reactive data fetching | Angular `httpResource` + `signal` for selected date | Manual `BehaviorSubject` + `switchMap` subscriptions | Signals-first convention (`.ai/steering/tech-stack.md`); automatic request cancellation and loading/error signals | Proposed — pending team review |
| Trip URL structure (`NC-D1`) | `/network/trips/:tripTemplateId/:date` | Opaque synthetic ID | Directly matches backend composite trip key (`NC-D1`) | Unresolved (`NC-D1`, blocks `WEB-NET-T03`) |
| By-stop page (`NC-Q1`) | Dedicated `/network/stops/:stopId` route | Line-only consultation | Directly fulfills `SRC-02` (*"lines, stops, schedules"*) | Unresolved (`NC-Q1`, blocks `WEB-NET-T03`) |

## 4. Failure Handling, Security, and Consistency Considerations

- **Public route isolation (`D-04`):** None of `/network*` routes attach `authGuard`; visitors access full public consultation immediately.
- **Fault isolation (`NFR-AV-01`):** Network pages never import or invoke `NotificationsApi`; notification outages cannot cause errors or spinners on public timetables.
- **Accessibility (`Principles #9`):** Semantic tables/lists, keyboard-accessible date input, and explicit `aria-live="polite"` loading/error regions.
