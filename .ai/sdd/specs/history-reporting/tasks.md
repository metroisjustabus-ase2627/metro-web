# Implementation and Validation Tasks — `history-reporting` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/history-reporting/`
- **Traces to:** `FR-HIS-01`, `FR-HIS-02`, `FR-HIS-03`, `NFR-DATA-01`, `NFR-SEC-02`

| Task ID | Description | Requirement(s) / Scenario(s) | Area / Files | Depends On | Verifiable Completion Condition | Status |
| --- | --- | --- | --- | --- | --- | :---: |
| `WEB-HIS-T01` | Write failing Vitest tests for `ValidationReportTab` filters (`WEB-HIS-S1`), inverted date validation & `roleGuard('Staff')` (`WEB-HIS-S2`), and tabbed disruption/ticket/degraded notification history (`WEB-HIS-S3`) before UI code (TDD Red baseline) | `FR-HIS-01..03`, `NFR-SEC-02`, `WEB-HIS-S1..S3` | `src/app/ops/history/*.spec.ts` | Team sign-off on specification | Tests fail against missing `src/app/ops/history/` module; baseline recorded in `validation.md` | Pending |
| `WEB-HIS-T02` | Implement `history.models.ts`, `HistoryApi`, and `StaffHistoryShellPage` with validated date-range (`From <= To`, `<= 366` days) and pagination controls | `FR-HIS-01`, `FR-HIS-02`, `NFR-SEC-02`, `WEB-HIS-S2` | `src/app/ops/history/` | `WEB-HIS-T01`, `WEB-ACC-T04` | Vitest tests verify query parameter serialization and inverted-date validation | Pending |
| `WEB-HIS-T03` | Implement `ValidationReportTab` (accepted/rejected KPIs + reason breakdown), `DisruptionHistoryTab`, and `TicketHistoryTab` | `FR-HIS-01`, `FR-HIS-02`, `FR-HIS-03`, `WEB-HIS-S1`, `WEB-HIS-S3` | `src/app/ops/history/`, `src/app/app.routes.ts` | `WEB-HIS-T02` | Vitest tests pass `WEB-HIS-S1..S3` (core tabs); `ng build` passes with 0 errors | Pending |
| `WEB-HIS-T04` | Add Playwright E2E verifying staff validation/disruption/ticket reports match persisted data across backend container restart (`NFR-DATA-01`) | `FR-HIS-01..03`, `NFR-DATA-01` | `e2e/history-reporting.spec.ts` | `WEB-HIS-T03` | E2E passes before and after container recreation | Pending |
| `WEB-HIS-T05` | (Unblocked 2026-12-03: `Q-02` accepted.) Implement `NotificationHistoryTab` querying `GET /api/v1/staff/history/notifications` with isolated `503` degraded-mode banner (`WEB-HIS-S3`) | `FR-HIS-02`, `NFR-AV-02`, `NFR-SEC-02`, `WEB-HIS-S3` | `src/app/ops/history/notification-history.tab.ts` | `WEB-HIS-T02`, `WEB-SUB-T02`, team decision on `Q-02` | Vitest tests verify sent notifications list and isolated `503` notice | Pending |
