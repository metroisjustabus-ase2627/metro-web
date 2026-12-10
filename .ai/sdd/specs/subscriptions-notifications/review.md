# Specification Review — `subscriptions-notifications` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/subscriptions-notifications/`
- **Reviewed artifacts:** `requirements.md`, `design.md`, `tasks.md`, `docs/spec/requirements.md` v2, `docs/spec/architecture/architecture.mmd`, `ADR-001`, `ADR-002`

## 1. Review Findings and Human Decisions

| Finding | Identified by (AI/Human) | Decision (accept/reject/defer) | Justification |
| --- | :---: | :---: | --- |
| **F1 — `Q-02` blocks Nginx proxy routing and UI API base:** Without team confirmation on whether `Metro.Notifications` owns `/api/v1/subscriptions*` and `/api/v1/notifications*`, modifying `nginx.conf` and `NotificationsApi` risks routing to the wrong container. | AI (Gemini 2.5 Pro) | **Accept** — team sign-off 2026-12-03 (`Q-02` accepted) | Marked `WEB-SUB-T02`, `WEB-SUB-T03`, and `WEB-SUB-T04` explicitly `Blocked` on `Q-02`, synchronized with `metro-core` `SUB-T04`/`SUB-T05`. |
| **F2 — Header notification widget could leak errors onto unrelated pages (`NFR-AV-02`):** If `NotificationBellWidget` lets `503` errors bubble to a global toast, visiting `/network` during a notification outage would violate `NFR-AV-02` (*"error only for the function that depends on it"*). | AI (Gemini 2.5 Pro) | **Accept** — team sign-off 2026-12-03 | Scoped `serviceUnavailable` signal strictly inside `NotificationsApi` and notification components (`WEB-SUB-S3`). |

## 2. Feature-Level Traceability Matrix

| Project source or documented assumption | Requirement ID | Design element | Task ID | Acceptance criterion |
| --- | --- | --- | --- | --- |
| `SRC-07`, `D-07`, `Q-02` | `FR-SUB-01..03` | `SubscriptionsPage`, `NotificationsApi` | `WEB-SUB-T01`, `WEB-SUB-T03` | Passenger subscribes, toggles channels/mute, and deletes subscriptions (`WEB-SUB-S1`) |
| `SRC-07`, `SRC-08`, `D-07`, `Q-02` | `FR-SUB-04`, `FR-SUB-05`, `FR-ACC-03` | `NotificationsInboxPage`, `NotificationBellWidget`, `403` handler | `WEB-SUB-T01`, `WEB-SUB-T04`, `WEB-SUB-T05` | Newest-first inbox with mark-as-read and `403` isolation (`WEB-SUB-S2`) |
| `SRC-10`, `ADR-002` | `FR-SUB-06`, `NFR-REL-02` | Inbox E2E verification against deduplicated backend feed | `WEB-SUB-T05` | Duplicate event yields at most 1 inbox item (`WEB-SUB-S2`) |
| `SRC-10`, `ADR-001` | `NFR-AV-01`, `NFR-AV-02` | Isolated `serviceUnavailable` signal + degraded banner + silent header fallback | `WEB-SUB-T01`, `WEB-SUB-T04`, `WEB-SUB-T05` | Only notification screens degrade on `503`; `/network` & `/tickets` unaffected (`WEB-SUB-S3`) |
| `SRC-10`, `SRC-12`, `D-08` | `NFR-REL-03`, `NFR-CON-01`, `NFR-PERF-02` | Eventual-consistency inbox refresh + outage recovery E2E | `WEB-SUB-T05` | Missed alerts appear after restart within `60 s` |
| `SRC-11`, `SRC-12`, `ADR-001`, `ADR-002` | `CON-ARC-01..05` | Independent SPA + Nginx `NOTIFICATIONS_UPSTREAM` + typed OpenAPI contracts | `WEB-SUB-T02`, `WEB-SUB-T03` | Zero browser AMQP/DB coupling; explicit proxy & contract boundaries |

## 3. Testability Challenge

Target requirement: **`NFR-AV-02`** (graceful UI degradation on notification outage) — 3 verifiable scenarios without inventing business rules:

1. **Inbox shows localized degraded banner:** Mocking `GET /api/v1/notifications` with `503 Service Unavailable` renders the degraded banner and Retry button inside `NotificationsInboxPage`.
2. **Global header remains functional:** Under the same `503` error, `NotificationBellWidget` catches the failure silently and all navigation links stay clickable without error modals.
3. **Recovery clears degraded state:** Clicking Retry after `GET /api/v1/notifications` returns `200 OK` clears `serviceUnavailable()` and renders the notifications list.

## 4. Short AI-Use Record

- **Tool/model:** Antigravity (`Gemini 2.5 Pro`).
- **Representative instruction:** *"Create complete frontend SDD artifacts for `subscriptions-notifications` in `metro-web`, covering all singular requirements (`FR-SUB-01..06`, `NFR-AV-01..02`, `NFR-REL-02..03`, `NFR-CON-01`, `NFR-PERF-02`, `CON-ARC-01..05`), degraded-mode isolation, and blocking `WEB-SUB-T02..T04` on `Q-02`."*
- **Review findings & human decision status:** Drafted and AI-reviewed; `Q-02`, `Q-03`, and `Q-04` await team confirmation before `WEB-SUB-T02..T04` proceed. **Team sign-off 2026-12-03:** all decisions in `requirements.md` §4 accepted as proposed (`.ai/sdd/decision-log.md`).
