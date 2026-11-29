# Feature Design — `subscriptions-notifications` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/subscriptions-notifications/`
- **Traces to:** `FR-SUB-01..06`, `FR-ACC-03`, `NFR-AV-01..02`, `NFR-REL-02..03`, `NFR-CON-01`, `NFR-PERF-02`, `CON-ARC-01..05`, `ADR-001`, `ADR-002`

## 1. Architecture, Models, and Component Responsibilities

- **Nginx Reverse Proxy (`nginx.conf` + `Dockerfile`, blocked on `Q-02`):**
  - Adds runtime `envsubst` variable `NOTIFICATIONS_UPSTREAM` (`default http://notifications:8081`) proxying `location /api/v1/subscriptions` and `location /api/v1/notifications` (and `/api/v1/staff/history/notifications`) with `proxy_connect_timeout 5s; proxy_read_timeout 5s;` (`NFR-REL-01`), keeping `Build Only Once` intact (`ADR-004`).
- **Models (`src/app/notifications/notifications.models.ts`):**
  - `SubscriptionTargetType = 'Line' | 'Stop' | 'ScheduledTrip'`
  - `SubscriptionDto`, `CreateSubscriptionRequest`, `UpdateSubscriptionPreferencesRequest`, `InAppNotificationDto`.
- **Data Access & Degraded State (`src/app/notifications/notifications.api.ts`):**
  - Typed `HttpClient` service exposing `serviceUnavailable = signal(false)` so `502`/`503`/`504`/network errors switch only notification views into degraded mode (`NFR-AV-02`) without raising uncaught global errors or affecting `NetworkApi`/`TicketsApi`.
- **Standalone Pages & Widgets (`src/app/notifications/`):**
  - `SubscriptionsPage` (`/subscriptions`, `roleGuard('Passenger')`): add subscription modal/form (line, stop, or trip), preference toggle switches (`EmailEnabled`, `InAppEnabled`, `IsMuted`), delete button, and degraded-mode fallback card.
  - `NotificationsInboxPage` (`/notifications`, `roleGuard('Passenger')`): newest-first feed, unread filter, "Mark as read" button, manual refresh button, and degraded-mode fallback card.
  - `NotificationBellWidget` (in `AppShell` header): displays unread badge when healthy; silently renders subtle `"Unavailable"` tooltip when `serviceUnavailable()` is `true` so global navigation never breaks (`NFR-AV-02`).

## 2. Interfaces, Cross-Boundary Interactions, and Sequence

| Boundary | Interaction Type | Protocol / Contract (`CON-ARC-04`) | Failure Case & Handling |
| --- | :---: | --- | --- |
| Browser -> Nginx `/api/v1/subscriptions*` & `/api/v1/notifications*` -> `Metro.Notifications` (proposed `Q-02`) | Synchronous | HTTP/JSON (`OpenAPI v1`, shared Bearer JWT `SUB-D1`) | `502`/`503`/`504` or `5 s` timeout -> sets `serviceUnavailable(true)` and shows localized degraded-mode card with Retry (`NFR-AV-02`); `403` -> access denied notice (`FR-ACC-03`); `metro-core` endpoints remain 100% unaffected (`NFR-AV-01`). |

```mermaid
sequenceDiagram
    participant P as Passenger (Browser)
    participant UI as NotificationsInboxPage
    participant NGX as Nginx (/api/v1/notifications)
    participant NOTIF as Metro.Notifications

    P->>UI: Open /notifications
    UI->>NGX: GET /api/v1/notifications (Bearer JWT)
    NGX->>NOTIF: Proxy to NOTIFICATIONS_UPSTREAM (timeout 5s)
    alt Metro.Notifications healthy
        NOTIF-->>UI: 200 OK (InAppNotificationDto[], newest-first)
        UI-->>P: Render notifications + Mark as read controls
    else Metro.Notifications stopped (502/503/timeout)
        NGX-->>UI: 502 Bad Gateway / 503 Service Unavailable
        UI-->>P: Show localized degraded-mode banner + Retry (rest of app unaffected)
    end
```

## 3. Design Decisions, Alternatives Considered, Assumptions, and Unresolved Questions

| Decision Area | Chosen Design | Alternative Considered | Rationale | Status |
| --- | --- | --- | --- | --- |
| Upstream routing (`Q-02`) | Nginx runtime `NOTIFICATIONS_UPSTREAM` routing `/api/v1/subscriptions*` and `/api/v1/notifications*` to `Metro.Notifications` | Proxy everything through `metro-core` | Preserves independent boundary (`CON-ARC-02`) and clean `NFR-AV-02` isolation without adding synchronous hops through `metro-core` | Unresolved (`Q-02`, blocks `WEB-SUB-T02..T04`) |
| Inbox updates | Pull on page load + explicit Refresh button (plus optional gentle polling when tab active) | WebSockets / SignalR | Keeps transport simple HTTP/JSON (`CON-ARC-03`), meets `60 s` target (`NFR-PERF-02`), zero extra broker/sticky-session complexity | Proposed — pending team review |
| Header failure isolation (`NFR-AV-02`) | Catch `NotificationsApi` failures inside `NotificationBellWidget` | Let errors bubble to global error toast on every page | Prevents notification downtime from spamming errors while browsing `/network` or `/tickets` | Confirmed (`Principles #4`) |

## 4. Failure Handling, Security, and Consistency Considerations

- **Strict partial-failure UX (`NFR-AV-02`):** Error boundary stays isolated to subscription/notification components; `NetworkLinesPage` and `MyTicketsPage` never depend on `NotificationsApi`.
- **Eventual consistency UX (`NFR-CON-01`):** Inbox includes a clear refresh control and timestamp so users understand async alert delivery.
