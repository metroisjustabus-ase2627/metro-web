# Implementation and Validation Tasks — `subscriptions-notifications` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/subscriptions-notifications/`
- **Traces to:** `FR-SUB-01..06`, `FR-ACC-03`, `NFR-AV-01..02`, `NFR-REL-02..03`, `NFR-CON-01`, `NFR-PERF-02`, `CON-ARC-01..05`

## Current integration status — 2026-12-10

| Current path | Evidence | State / remaining work |
| --- | --- | --- |
| `WEB-API-T05` | `src/app/pages/updates.page.ts`, `src/app/core/metro-api.service.ts`, `nginx.conf` | Line/stop subscriptions, preference updates, removal, notification listing, and read-state actions are wired. Scheduled-trip subscriptions and isolated outage/recovery behavior are not fully verified. |
| Verification | `src/app/core/metro-api.service.spec.ts` | Shared suite passes; live Notifications service and degraded-mode E2E are not verified. |

The detailed tasks below describe the original module-specific acceptance plan. Their `Pending` values refer to those exact scenario tests and components, not absence of the shared-app integration above.

| Task ID | Description | Requirement(s) / Scenario(s) | Area / Files | Depends On | Verifiable Completion Condition | Status |
| --- | --- | --- | --- | --- | --- | :---: |
| `WEB-SUB-T01` | Write failing Vitest tests for `SubscriptionsPage` (`WEB-SUB-S1`), `NotificationsInboxPage` newest-first & mark-read (`WEB-SUB-S2`), and `503` degraded-mode isolation (`WEB-SUB-S3`) before UI code (TDD Red baseline) | `FR-SUB-01..05`, `FR-ACC-03`, `NFR-AV-02`, `WEB-SUB-S1..S3` | `src/app/notifications/*.spec.ts` | Team sign-off on specification | Tests fail against missing `src/app/notifications/` module; baseline recorded in `validation.md` | Pending |
| `WEB-SUB-T02` | (Unblocked 2026-12-03: `Q-02` accepted.) Update `nginx.conf`, `Dockerfile`, and `docker-compose*.yml` to add runtime `NOTIFICATIONS_UPSTREAM` routing for `/api/v1/subscriptions*` and `/api/v1/notifications*` (`5 s` timeout) | `CON-ARC-02`, `NFR-AV-02`, `NFR-REL-01` | `nginx.conf`, `Dockerfile`, `docker-compose*.yml` | Team decision on `Q-02` | `docker compose config -q` valid; Nginx proxies notifications independently of `metro-core` | Pending |
| `WEB-SUB-T03` | (Unblocked 2026-12-03: `Q-02` accepted.) Implement `notifications.models.ts`, `NotificationsApi` (with isolated `serviceUnavailable` signal), and `SubscriptionsPage` (`/subscriptions`) | `FR-SUB-01..03`, `FR-ACC-03`, `CON-ARC-04`, `WEB-SUB-S1` | `src/app/notifications/` | `WEB-SUB-T01`, `WEB-SUB-T02`, `WEB-ACC-T04` | Vitest tests pass `WEB-SUB-S1` and `403` handling | Pending |
| `WEB-SUB-T04` | (Unblocked 2026-12-03: `Q-02` accepted.) Implement `NotificationsInboxPage` (`/notifications`) and resilient `NotificationBellWidget` isolating `502`/`503`/timeout errors (`WEB-SUB-S2`, `WEB-SUB-S3`) | `FR-SUB-04..06`, `NFR-AV-02`, `WEB-SUB-S2`, `WEB-SUB-S3` | `src/app/notifications/`, `src/app/app.routes.ts` | `WEB-SUB-T03` | Vitest tests pass `WEB-SUB-S2`, `WEB-SUB-S3`; `ng build` passes with 0 errors | Pending |
| `WEB-SUB-T05` | Add Playwright E2E fault-isolation and recovery test: stop `Metro.Notifications`, verify `/network` works and `/notifications` shows degraded banner (`NFR-AV-02`), restart container, verify missed alerts appear within `60 s` with zero duplicates (`NFR-REL-02..03`, `NFR-PERF-02`) | `FR-SUB-04`, `FR-SUB-06`, `NFR-AV-01..02`, `NFR-REL-02..03`, `NFR-CON-01`, `NFR-PERF-02` | `e2e/notifications-degraded.spec.ts` | `WEB-SUB-T04` | E2E passes full outage + recovery cycle against containerized stack | Pending |
