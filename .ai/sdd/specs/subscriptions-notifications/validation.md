# Validation — `subscriptions-notifications`

## Current verification — 2026-12-10

| Check | Result |
| --- | --- |
| `npm run format` / `npm run format:check` | Passed; Prettier completed and all source files are formatted. |
| `npx --prefix metro-web tsc --noEmit -p metro-web/tsconfig.app.json` | Passed with no diagnostics. |
| `npm run build` | Passed; Angular reported stylesheet-budget warnings only. |
| `npm run test:ci` | Passed: 5 files, 10 tests; no dedicated updates-page or Notifications outage test is present. |
| `npm audit` | Passed: 0 vulnerabilities after the Vite override. |
| Browser/backend E2E | Not run; user will perform the browser check. |

The original TDD planning and baseline notes below are historical. Current partial implementation status is recorded above and in `.status`; live Notifications routing and outage/recovery behavior remain unverified.

- **Feature folder:** `.ai/sdd/specs/subscriptions-notifications/`
- **Status:** Specification drafted & AI-reviewed (team sign-off 2026-12-03, `Q-02` accepted; see `.ai/sdd/decision-log.md`); **implementation and executable tests not yet started (TDD baseline)**.

## Scope and traceability

Selected complete scenario(s) for implementation: `WEB-SUB-S1` through `WEB-SUB-S3` (minimum first target once `Q-02` is confirmed: `WEB-SUB-S3` — degraded-mode isolation when `Metro.Notifications` returns `503`).

| Requirement / scenario | Task | Code location | Test identifier | Final result |
| --- | --- | --- | --- | :---: |
| `FR-SUB-01..03` (`WEB-SUB-S1`) | `WEB-SUB-T01`, `WEB-SUB-T03` | Not implemented yet (`src/app/notifications/`) | `WEB_SUB_S1_CreateToggleDeleteSubscription` (planned) | **Not run** |
| `FR-SUB-04..06`, `FR-ACC-03` (`WEB-SUB-S2`) | `WEB-SUB-T01`, `WEB-SUB-T04`, `WEB-SUB-T05` | Not implemented yet (`src/app/notifications/`) | `WEB_SUB_S2_InboxNewestFirstAndMarkRead` (planned) | **Not run** |
| `NFR-AV-01`, `NFR-AV-02` (`WEB-SUB-S3`) | `WEB-SUB-T01`, `WEB-SUB-T02`, `WEB-SUB-T04`, `WEB-SUB-T05` | Not implemented yet (`nginx.conf`, `src/app/notifications/`) | `WEB_SUB_S3_DegradedModeIsolatesNotificationsOutage` (planned) | **Not run** |
| `NFR-REL-02..03`, `NFR-CON-01`, `NFR-PERF-02`, `CON-ARC-01..05` | `WEB-SUB-T02`, `WEB-SUB-T05` | `docs/adr/ADR-001..002.md` synced; Nginx proxy & E2E pending | `e2e/notifications-degraded.spec.ts` (planned) | **Not run** |

## Execution evidence

Working directory and prerequisites: `metro-web` repository root (Node 24, Angular 22, Vitest 5, Playwright).

- Initial command: *Not run — `WEB-SUB-T02..T04` blocked until the 2026-12-03 sign-off of `Q-02` (`NOTIFICATIONS_UPSTREAM` routing vs `metro-core`).*
  Result: No `src/app/notifications/` files exist yet; no feature tests executed.
- Final command(s): *Not run.*
  Result: Pending `Q-02` resolution and TDD implementation.

## AI assistance and human decisions

- Tool/model and representative instruction(s): Antigravity (`Gemini 2.5 Pro`) created the frontend validation baseline for `subscriptions-notifications`.
- Human review and significant decision(s): Team must formally resolve `Q-02` before modifying `nginx.conf` or creating `NotificationsApi`.
- Artifact refinements, if any: Isolated degraded-mode error handling from global navigation so `NFR-AV-02` is testable in unit and E2E tests.

## Limitations and reflection

- Feature is at the pre-implementation validation-baseline stage; blocking `WEB-SUB-T02..T04` on `Q-02` prevents building against an unconfirmed reverse-proxy boundary.
