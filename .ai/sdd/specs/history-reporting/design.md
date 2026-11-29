# Feature Design — `history-reporting` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/history-reporting/`
- **Traces to:** `FR-HIS-01`, `FR-HIS-02`, `FR-HIS-03`, `NFR-DATA-01`, `NFR-SEC-02`

## 1. Architecture, Models, and Component Responsibilities

- **Models (`src/app/ops/history/history.models.ts`):**
  - `ValidationReportDto` (`acceptedCount`, `rejectedCount`, `rejectedByReason: Record<string, number>`), `PagedResult<T>`, `HistoricalDisruptionDto`, `HistoricalTicketDto`, `SentNotificationDto`.
- **Data Access (`src/app/ops/history/history.api.ts`):**
  - `getValidationReport(filters)`, `getDisruptionHistory(from, to, page, pageSize)`, `getTicketHistory(from, to, page, pageSize)` -> `metro-core`.
  - `getNotificationHistory(from, to, page, pageSize)` -> `Metro.Notifications` (pending `Q-02`, with isolated error signal).
- **Standalone Pages (`src/app/ops/history/`):**
  - `StaffHistoryShellPage` (`/staff/history`, `roleGuard('Staff')`): tabbed layout (`Validations`, `Disruptions`, `Tickets`, `Notifications`) sharing validated period filter signals (`from`, `to`, `from <= to`, span `<= 366` days).
  - `ValidationReportTab`, `DisruptionHistoryTab`, `TicketHistoryTab`, `NotificationHistoryTab` (degrades independently on `503`).

## 2. Interfaces, Cross-Boundary Interactions, and Sequence

| Boundary | Interaction Type | Protocol / Contract (`CON-ARC-04`) | Failure Case & Handling |
| --- | :---: | --- | --- |
| Browser -> Nginx `/api/` -> `metro-core` (`/api/v1/staff/history/{validations,disruptions,tickets}`) | Synchronous | HTTP/JSON (`OpenAPI v1`, Staff JWT) | `400` -> date-range error banner; `401`/`403` -> auth guard/redirect; `5xx`/timeout -> retry card per tab. |
| Browser -> Nginx -> `Metro.Notifications` (`/api/v1/staff/history/notifications`, pending `Q-02`) | Synchronous | HTTP/JSON (`OpenAPI v1`, Staff JWT) | `502`/`503`/timeout -> isolated degraded notice strictly inside Notifications tab (`NFR-AV-02`). |

```mermaid
sequenceDiagram
    participant S as Staff (Browser)
    participant TAB as StaffHistoryShellPage
    participant CORE as metro-core (/api/v1/staff/history/*)
    participant NOTIF as Metro.Notifications (proposed Q-02)

    S->>TAB: Select period [2026-11-01, 2026-11-30]
    TAB->>CORE: GET /api/v1/staff/history/validations & /disruptions & /tickets
    CORE-->>TAB: 200 OK (aggregated counts + paged history)
    TAB->>NOTIF: GET /api/v1/staff/history/notifications (when tab opened)
    alt Notifications healthy
        NOTIF-->>TAB: 200 OK (sent notifications)
    else Notifications down (503)
        NOTIF-->>TAB: 503 -> Degraded notice inside Notifications tab only
    end
```

## 3. Design Decisions, Alternatives Considered, Assumptions, and Unresolved Questions

| Decision Area | Chosen Design | Alternative Considered | Rationale | Status |
| --- | --- | --- | --- | --- |
| Tabbed lazy fetching | Query each history tab only when active (Signals + `httpResource`) | Fetch all 4 history endpoints simultaneously on page mount | Reduces DB load and isolates notification downtime to the Notifications tab | Proposed — pending team review |
| Historical schedule cache (`FR-HIS-03`) | Key any read query by `(lineId, date)` without overwriting past-date results | Single line-level timetable cache ignoring date | Preserves past-date historical timetables accurately | Proposed — pending team review |
| Notification history endpoint (`Q-02`) | Isolated into `WEB-HIS-T05` (`Blocked`) | Hardcode `metro-core` endpoint before `Q-02` | Stays aligned with `metro-core` `HIS-T05` | Unresolved (`Q-02`, blocks `WEB-HIS-T05`) |

## 4. Failure Handling, Security, and Consistency Considerations

- **Role boundary (`NFR-SEC-02`):** `/staff/history*` requires `roleGuard('Staff')`.
- **Client + server date-range validation (`HIS-D3`):** Prevents accidental `From > To` or multi-year scans while displaying backend `400` responses clearly.
