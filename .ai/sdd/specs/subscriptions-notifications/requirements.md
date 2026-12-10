# Feature Specification — `subscriptions-notifications` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/subscriptions-notifications/`
- **Parent system spec:** `docs/spec/requirements.md` v2 (`FR-SUB-01..06`, `FR-ACC-03`, `NFR-AV-01`, `NFR-AV-02`, `NFR-REL-02`, `NFR-REL-03`, `NFR-CON-01`, `NFR-PERF-02`, `CON-ARC-01..05`; decision `D-07`, open questions `Q-02`, `Q-03`, `Q-04`)
- **Related ADRs:** `docs/adr/ADR-001-distributed-architecture-and-communication.md`, `docs/adr/ADR-002-transactional-outbox-and-idempotency.md`
- **Status:** Approved 2026-12-03 — team sign-off: proposals by Pepe and Daniel accepted by Filippo (majority of the team); see `.ai/sdd/decision-log.md`

## 1. Feature Description, User Stories, and Context

Provides authenticated Passengers with `/subscriptions` (manage subscriptions to lines, stops, or trips and toggle e-mail/in-app/mute preferences) and `/notifications` (newest-first in-app notification inbox with mark-as-read), plus Nginx reverse-proxy routing (`NOTIFICATIONS_UPSTREAM`, pending `Q-02`) and localized degraded-mode UX (`NFR-AV-02`, `Principles #4`) whenever `Metro.Notifications` is unavailable.

### User Stories
- **US-WEB-SUB-01:** As a **Passenger**, I want to subscribe to lines, stops, or trips, toggle e-mail/in-app channels, mute, or remove subscriptions, so that I control how I am alerted.
- **US-WEB-SUB-02:** As a **Passenger**, I want an in-app notification inbox ordered newest-first where I can mark alerts as read, with unread badge visibility in the navigation bar.
- **US-WEB-SUB-03:** As a **Passenger**, when the notifications service is temporarily down, I want only the Subscriptions/Notifications panel to display a clear unavailable notice while network consultation and tickets continue working seamlessly (`NFR-AV-02`).

### Supporting Project Statement Passages (`v1.1`, 2026-11-17)
- **Technical Description §7 (accounts, subscriptions) [`SRC-07`]:** *"determine which passengers are affected and notify them"*; *"control their subscriptions and notification preferences"*.
- **Technical Description §8 (operational staff) [`SRC-08`]:** changes *"may result in notifications"*.
- **Technical Description §10 (failures) [`SRC-10`]:** failures should not make *"the entire system unavailable"*; no *"same notification multiple times"*.
- **Application and Architecture [`SRC-11`]:** *"distributed, multi-component; A single backend… does not satisfy"*.
- **Communication and Integration [`SRC-12`]:** *"synchronous and asynchronous communication, failures, retries, duplicates, consistency"*.

### Actors, Inputs, Outputs, and External Dependencies
- **Actors:** `Passenger` (`roleGuard('Passenger')` / authenticated JWT).
- **Inputs:** Subscription creation (`TargetType`, `TargetId`, `EmailEnabled`, `InAppEnabled`, `IsMuted`), preference toggle updates, mark-as-read clicks.
- **Outputs:** Synchronous HTTP calls to `/api/v1/subscriptions*` and `/api/v1/notifications*` (proxied by Nginx to `NOTIFICATIONS_UPSTREAM` pending `Q-02`), inbox list, unread count badge, and localized degraded-mode banner (`502`/`503`/timeout).
- **External components / interfaces:** `Metro.Notifications` (via Nginx reverse proxy, pending `Q-02`). `metro-web` never connects to `RabbitMQ` or `PostgreSQL` directly (`Principles #1`, `CON-ARC-03`).

### Scope and Boundaries
- **In scope:** Subscription management UI (`FR-SUB-01..03`), in-app inbox UI (`FR-SUB-05`, `FR-ACC-03`), degraded-mode isolation (`NFR-AV-01`, `NFR-AV-02`), Nginx upstream proxy rule (`CON-ARC-01..04`), and E2E verification of delivery/deduplication/recovery/latency (`FR-SUB-04`, `FR-SUB-06`, `NFR-REL-02..03`, `NFR-CON-01`, `NFR-PERF-02` server-owned behavior verified end-to-end through the UI).
- **Out of scope:** Mobile push / SMS (`docs/spec/requirements.md` §7), AMQP event consumption or deduplication logic (owned by `Metro.Notifications`).

## 2. Requirements (EARS + Origin, ISO/IEC/IEEE 29148)

| ID | Statement (EARS) | Source | Origin | Pri |
| --- | --- | --- | :---: | :---: |
| `FR-SUB-01` | While authenticated as `Passenger`, the web app shall let the passenger subscribe to a `Line`, `Stop`, or `ScheduledTrip` with `EmailEnabled`, `InAppEnabled`, and `IsMuted` toggles via `POST /api/v1/subscriptions`. | SRC-07 | S | Must |
| `FR-SUB-02` | While authenticated as `Passenger`, the web app shall list the passenger's subscriptions (`GET /api/v1/subscriptions`) and let them delete any subscription (`DELETE /api/v1/subscriptions/{id}`), removing it from the list immediately on success. | SRC-07 | S | Must |
| `FR-SUB-03` | While authenticated as `Passenger`, the web app shall let the passenger toggle `EmailEnabled`, `InAppEnabled`, and `IsMuted` per subscription (`PUT /api/v1/subscriptions/{id}`) (`D-07`). | SRC-07 | S + T (D-07) | Must |
| `FR-SUB-04` | After staff register/change/close a disruption or change a schedule, the passenger inbox (`GET /api/v1/notifications`) shall display the resulting notification for matching unmuted subscribers upon refresh/poll. | SRC-07, SRC-08 | S | Must |
| `FR-SUB-05` | While authenticated as `Passenger`, `/notifications` shall display in-app notifications ordered newest-first and allow marking each notification as read (`POST /api/v1/notifications/{id}/read`), updating unread state cleanly (`D-07`). | SRC-07 | T (D-07) | Should |
| `FR-SUB-06` | When `Metro.Notifications` deduplicates duplicate events or overlapping subscriptions, the inbox UI shall display at most one notification card per `SourceMessageId` (cross-repo E2E verification). | SRC-10 | S | Must |
| `FR-ACC-03` | If `Metro.Notifications` returns `403 Forbidden` for another passenger's subscription or notification, then the UI shall render an access-denied message without displaying foreign data. | SRC-07 | D | Must |
| `NFR-AV-01` | While `Metro.Notifications` or `RabbitMQ` is unavailable, all `metro-web` pages unrelated to notifications (consultation, tickets, validation) shall continue functioning normally without errors. | SRC-10 | S | Must |
| `NFR-AV-02` | If `/api/v1/subscriptions*` or `/api/v1/notifications*` returns `502`, `503`, `504`, or network timeout, then the web app shall display a clear degraded-mode banner strictly inside the Subscriptions/Notifications panel (and hide/disable unread count errors in the global header) without blocking the rest of the SPA (`Principles #4`). | SRC-10 | D | Should |
| `NFR-REL-02` | Cross-repo E2E verification: duplicate backend message delivery shall never surface duplicate entries in the passenger's `/notifications` inbox. | SRC-10, SRC-12 | S | Must |
| `NFR-REL-03` | Cross-repo E2E verification: once `Metro.Notifications` restarts after an outage, refreshing `/notifications` shall display all missed notifications cleanly. | SRC-10 | D | Must |
| `NFR-CON-01` | Cross-repo architectural alignment: UI flows shall accept eventual consistency between core mutations (e.g., disruption save) and notification appearance without blocking core confirmation states (`ADR-002`). | SRC-12 | S | Must |
| `NFR-PERF-02` | Cross-repo E2E verification: when all components are healthy, new notifications shall appear in `/notifications` within `60 s` of the triggering staff change (`D-08`). | SRC-07 | T (D-08) | Should |
| `CON-ARC-01` | `metro-web` shall remain an independently deployed SPA component communicating over HTTP/JSON rather than embedding backend logic (`Principles #1`). | SRC-11 | S | Must |
| `CON-ARC-02` | `metro-web` Nginx reverse proxy shall route `/api/v1/subscriptions*` and `/api/v1/notifications*` to the independent `Metro.Notifications` container (`NOTIFICATIONS_UPSTREAM`, pending `Q-02`). | SRC-11 | S | Must |
| `CON-ARC-03` | `metro-web` shall communicate strictly synchronously over HTTP/JSON and never open AMQP/RabbitMQ or database connections from the browser. | SRC-12 | S | Must |
| `CON-ARC-04` | Frontend TypeScript DTOs in `notifications.models.ts` shall match versioned `OpenAPI v1` contracts exposed by `Metro.Notifications`. | SRC-11, SRC-12 | S | Must |
| `CON-ARC-05` | Component boundaries and communication trade-offs shall remain aligned with `docs/adr/ADR-001` and `ADR-002`. | SRC-12 | S | Must |

## 3. Acceptance Scenarios (Given / When / Then)

```gherkin
Scenario: WEB-SUB-S1 — Passenger creates, toggles channels on, and deletes a subscription (FR-SUB-01..03)
  Given an authenticated Passenger on "/subscriptions"
  When the Passenger subscribes to Line L1 with InAppEnabled = true and EmailEnabled = false
  Then POST /api/v1/subscriptions sends the exact flags and Line L1 appears in the list
  When the Passenger toggles IsMuted = true and later clicks "Delete"
  Then PUT /api/v1/subscriptions/{id} and DELETE /api/v1/subscriptions/{id} update the list cleanly

Scenario: WEB-SUB-S2 — Inbox renders notifications newest-first and marks read (FR-SUB-04..06, FR-ACC-03)
  Given GET /api/v1/notifications returns N2 (09:00, unread) and N1 (08:00, read)
  When the Passenger opens "/notifications"
  Then N2 renders above N1 with an "Unread" indicator
  When the Passenger clicks "Mark as read" on N2
  Then POST /api/v1/notifications/{N2}/read succeeds and N2 displays as read

Scenario: WEB-SUB-S3 — Degraded-mode banner isolates Metro.Notifications outage (NFR-AV-01, NFR-AV-02)
  Given Metro.Notifications is stopped so GET /api/v1/notifications returns 503 Service Unavailable
  When a Passenger navigates between "/network", "/tickets/mine", and "/notifications"
  Then "/network" and "/tickets/mine" load with zero errors
  And "/notifications" renders a clear localized "Notifications are temporarily unavailable" banner with a Retry button
  And the global navigation bar does not crash or throw unhandled errors
```

## 4. Assumptions, Team Decisions, and Open Questions

| ID | Type | Statement | Reason | Status |
| --- | --- | --- | --- | --- |
| `Q-02` | Cross-repo Open Question (`v2 §8.3`) | Confirms whether Nginx proxies `/api/v1/subscriptions*` and `/api/v1/notifications*` to `NOTIFICATIONS_UPSTREAM` (`Metro.Notifications`) or keeps them on `API_UPSTREAM` (`metro-core`). Proposed: route to `NOTIFICATIONS_UPSTREAM` so a notification outage cleanly returns `502`/`503` for `NFR-AV-02` while `metro-core` stays healthy. | Directly governs `nginx.conf`, `Dockerfile`, and `NotificationsApi` error boundaries. | Accepted 2026-12-03: `Metro.Notifications` owns subscriptions and notifications |
| `Q-03` / `Q-04` | Cross-repo Open Questions (`v2 §8.3`) | Notification thresholds (`>= 5` min delay update, `7`-day schedule horizon) inform help text shown on `/subscriptions`. | Avoids stating unconfirmed delivery guarantees in UI help text. | Accepted 2026-12-03: notify on creation, delay change >= 5 min, and closing (Q-03); schedule changes notify trips in the next 7 days (Q-04) |
