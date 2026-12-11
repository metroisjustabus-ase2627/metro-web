# Implementation and Validation Tasks — `network-maintenance` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/network-maintenance/`
- **Traces to:** `FR-OPS-01`, `FR-OPS-02`, `FR-OPS-03`, `FR-OCC-04`, `NFR-SEC-02`

## Current integration status — 2026-12-10

| Current path | Evidence | State / remaining work |
| --- | --- | --- |
| `WEB-API-T08` | `src/app/pages/staff.page.ts`, `src/app/pages/staff.page.html`, `src/app/core/metro-api.service.ts` | Staff can create stops, ordered lines, and schedules. Edit flows and all planned field-validation scenarios are not implemented or verified. |
| Verification | `src/app/pages/staff.page.spec.ts`, `src/app/core/metro-api.service.spec.ts` | Shared suite passes; form rendering and selected line/schedule payloads are tested. Live backend operations remain unverified. |

The detailed tasks below describe the original module-specific acceptance plan. Their `Pending` values refer to those exact scenario tests and components, not absence of the shared-app integration above.

| Task ID | Description | Requirement(s) / Scenario(s) | Area / Files | Depends On | Verifiable Completion Condition | Status |
| --- | --- | --- | --- | --- | --- | :---: |
| `WEB-OPS-T01` | Write failing Vitest tests for `NetworkAdminApi`, `<2` stops and non-increasing stop-time validation feedback (`WEB-OPS-S1..S3`), and `roleGuard('Staff')` (`WEB-OPS-S4`) before UI code (TDD Red baseline) | `FR-OPS-01..03`, `FR-OCC-04`, `NFR-SEC-02`, `WEB-OPS-S1..S4` | `src/app/ops/network/*.spec.ts` | Team sign-off on specification | Tests fail against missing `src/app/ops/network/` module; baseline recorded in `validation.md` | Pending |
| `WEB-OPS-T02` | Implement `NetworkAdminApi` and `StaffStopsPage` (create, edit, soft-deactivate stops) | `FR-OPS-01`, `NFR-SEC-02` | `src/app/ops/network/` | `WEB-OPS-T01`, `WEB-ACC-T04` | Vitest tests verify stop CRUD payloads and `409`/`400` error rendering | Pending |
| `WEB-OPS-T03` | (Unblocked 2026-12-03: `OPS-A1` accepted.) Implement `StaffLinesPage` with ordered stop controls, `DefaultCapacity` validation, and `400` field-error mapping (`WEB-OPS-S1`, `WEB-OPS-S2`) | `FR-OPS-01`, `FR-OPS-03`, `FR-OCC-04`, `WEB-OPS-S1`, `WEB-OPS-S2` | `src/app/ops/network/staff-lines.page.ts` | `WEB-OPS-T02`, team confirmation of `OPS-A1` | Vitest tests pass `WEB-OPS-S1` and `<2` stops validation | Pending |
| `WEB-OPS-T04` | (Unblocked 2026-12-03: `NC-D2` accepted.) Implement `StaffSchedulesPage` with `ServiceDayType` dropdown, stop-time inputs, strictly increasing time validation, and optional `CapacityOverride` (`WEB-OPS-S2`, `WEB-OPS-S3`) | `FR-OPS-02`, `FR-OPS-03`, `FR-OCC-04`, `WEB-OPS-S2`, `WEB-OPS-S3` | `src/app/ops/network/staff-schedules.page.ts`, `src/app/app.routes.ts` | `WEB-OPS-T03`, team confirmation of `NC-D2` | Vitest tests pass `WEB-OPS-S2..S4`; `ng build` passes with 0 errors | Pending |
