# Implementation and Validation Tasks — `ticket-validation-occupancy` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/ticket-validation-occupancy/`
- **Traces to:** `FR-VAL-01..04`, `FR-OCC-01..03`, `NFR-SEC-02`, `D-02`, `D-03`, `D-05`

## Current integration status — 2026-12-10

| Current path | Evidence | State / remaining work |
| --- | --- | --- |
| `WEB-API-T06`, `WEB-API-T08` | `src/app/pages/staff.page.ts`, `src/app/pages/history.page.ts`, `src/app/core/metro-api.service.ts` | Staff can submit simulated ticket validation and view occupancy; history includes validation reports. Full rejection-state, passenger occupancy, and persistence scenarios remain unverified. |
| Verification | `src/app/pages/staff.page.spec.ts`, `src/app/core/metro-api.service.spec.ts` | Shared suite passes; a validation payload and Staff form rendering are covered, but no live backend test was run. |

The detailed tasks below describe the original module-specific acceptance plan. Their `Pending` values refer to those exact scenario tests and components, not absence of the shared-app integration above.

| Task ID | Description | Requirement(s) / Scenario(s) | Area / Files | Depends On | Verifiable Completion Condition | Status |
| --- | --- | --- | --- | --- | --- | :---: |
| `WEB-VAL-T01` | Write failing Vitest tests for `SimulatedValidatorPage` (accepted, duplicate, all 5 rejection codes — `WEB-VAL-S1`), `StaffOccupancyPage` + `OccupancyLevelBadge` (`WEB-VAL-S2`), and `roleGuard('Staff')` (`WEB-VAL-S3`) before UI code (TDD Red baseline) | `FR-VAL-01..04`, `FR-OCC-01..03`, `NFR-SEC-02`, `WEB-VAL-S1..S3` | `src/app/validations/*.spec.ts`, `src/app/ops/validations/*.spec.ts` | Team sign-off on specification | Tests fail against missing validation/occupancy modules; baseline recorded in `validation.md` | Pending |
| `WEB-VAL-T02` | Implement `validation.models.ts`, `ValidationsApi`, and `OccupancyLevelBadge` wired into `network-consultation` pages (`FR-OCC-03`) | `FR-OCC-03`, `WEB-VAL-S2` | `src/app/validations/`, `src/app/network/` | `WEB-VAL-T01`, `WEB-NET-T03` | Vitest tests verify `Low`/`Medium`/`High`/`Full` badges with zero raw integers shown | Pending |
| `WEB-VAL-T03` | **Confirm `VAL-D1` & `VAL-D2` first.** Implement `SimulatedValidatorPage` (`/staff/validator`) and `StaffOccupancyPage` (`/staff/occupancy`) behind `roleGuard('Staff')` | `FR-VAL-01..04`, `FR-OCC-01..02`, `NFR-SEC-02`, `WEB-VAL-S1..S3` | `src/app/ops/validations/`, `src/app/app.routes.ts` | `WEB-VAL-T02`, `WEB-ACC-T04`, team confirmation of `VAL-D1`/`VAL-D2` | Vitest tests pass `WEB-VAL-S1..S3`; `ng build` passes with 0 errors | Pending |
| `WEB-VAL-T04` | Add Playwright E2E verifying ticket purchase -> validation -> duplicate validation -> occupancy increment across `metro-core` and `metro-web` | `FR-VAL-01..04`, `FR-OCC-01..03` | `e2e/validation-occupancy.spec.ts` | `WEB-VAL-T03`, `WEB-TKT-T05` | E2E passes against containerized stack | Pending |
| `WEB-VAL-T05` | (Unblocked 2026-12-03: `Q-01` accepted.) Display newly activated pass expiry timestamp on first accepted validation in `SimulatedValidatorPage` per confirmed `Q-01` rule | `FR-VAL-01`, `FR-TKT-06` | `src/app/ops/validations/simulated-validator.page.ts` | `WEB-VAL-T03`, team decision on `Q-01` | Unit test verifies exact activation feedback per confirmed `Q-01` | Pending |
