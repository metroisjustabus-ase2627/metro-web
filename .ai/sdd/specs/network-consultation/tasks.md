# Implementation and Validation Tasks — `network-consultation` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/network-consultation/`
- **Traces to:** `FR-NET-01`, `FR-NET-02`, `FR-NET-03`, `NFR-AV-01`, `D-04`

## Current integration status — 2026-12-10

| Current path | Evidence | State / remaining work |
| --- | --- | --- |
| `WEB-API-T03` | `src/app/pages/network.page.ts`, `src/app/core/metro-api.service.ts` | Public lines, date-based line trips, and selected-trip stop times are wired. Stop-specific schedule routes and full requirement acceptance are not verified. |
| Verification | `src/app/pages/network.page.spec.ts` | Network rendering test and shared automated checks pass; live browser/backend and outage scenarios remain unverified. |

The detailed tasks below describe the original module-specific acceptance plan. Their `Pending` values refer to those exact scenario tests and components, not absence of the shared-app integration above.

| Task ID | Description | Requirement(s) / Scenario(s) | Area / Files | Depends On | Verifiable Completion Condition | Status |
| --- | --- | --- | --- | --- | --- | :---: |
| `WEB-NET-T01` | Write failing Vitest component/service tests for anonymous line listing (`WEB-NET-S1`), line/stop date queries (`WEB-NET-S2`), and trip detail `200`/`404` states (`WEB-NET-S3`) before UI code (TDD Red baseline) | `FR-NET-01..03`, `WEB-NET-S1..S3` | `src/app/network/*.spec.ts` | Team sign-off on specification | Tests fail against missing `src/app/network/` module; baseline recorded in `validation.md` | Pending |
| `WEB-NET-T02` | Implement typed DTOs (`network.models.ts` with disruption/occupancy extension hooks) and `NetworkApi` service | `FR-NET-01..03`, `CON-ARC-04` | `src/app/network/` | `WEB-NET-T01` | `NetworkApi` unit tests pass against `HttpTestingController` | Pending |
| `WEB-NET-T03` | (Unblocked 2026-12-03: `NC-D1`, `NC-D2`, `NC-Q1`, `NC-Q2` accepted.) Implement standalone `NetworkLinesPage`, `LineSchedulePage`, `StopSchedulePage`, and `TripDetailPage` with public routes in `app.routes.ts` | `FR-NET-01..03`, `D-04`, `WEB-NET-S1..S3` | `src/app/network/`, `src/app/app.routes.ts` | `WEB-NET-T02`, team confirmation of `NC-D1/D2/Q1/Q2` | Vitest tests pass `WEB-NET-S1..S3`; `ng build` passes with 0 errors | Pending |
| `WEB-NET-T04` | Add Playwright E2E test verifying anonymous consultation renders normally while `Metro.Notifications` container is stopped (`WEB-NET-S4`) | `FR-NET-01..03`, `NFR-AV-01`, `WEB-NET-S4` | `e2e/network-consultation.spec.ts` | `WEB-NET-T03` | E2E passes with notifications container stopped | Pending |
