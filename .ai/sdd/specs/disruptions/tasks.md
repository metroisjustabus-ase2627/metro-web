# Implementation and Validation Tasks — `disruptions` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/disruptions/`
- **Traces to:** `FR-DIS-01`, `FR-DIS-02`, `FR-DIS-03`, `FR-NET-04`, `FR-OPS-04`, `NFR-SEC-02`

## Current integration status — 2026-12-10

| Current path | Evidence | State / remaining work |
| --- | --- | --- |
| `WEB-API-T08` | `src/app/pages/staff.page.ts`, `src/app/pages/staff.page.html`, `src/app/core/metro-api.service.ts` | Staff can register and close disruptions; active disruptions load from Core. Scope-specific behavior and passenger-visible lifecycle scenarios remain unverified. |
| Verification | `src/app/pages/staff.page.spec.ts`, `src/app/core/metro-api.service.spec.ts` | Shared suite passes, including form rendering and selected command payloads; live browser/backend E2E is pending. |

The detailed tasks below describe the original module-specific acceptance plan. Their `Pending` values refer to those exact scenario tests and components, not absence of the shared-app integration above.

| Task ID | Description | Requirement(s) / Scenario(s) | Area / Files | Depends On | Verifiable Completion Condition | Status |
| --- | --- | --- | --- | --- | --- | :---: |
| `WEB-DIS-T01` | Write failing Vitest tests for scope-adaptive `DisruptionFormPage` (`WEB-DIS-S1`), `TripDisruptionBadge` overlay (`WEB-DIS-S2`), close/`409` handling (`WEB-DIS-S3`), and `roleGuard('Staff')` (`WEB-DIS-S4`) before UI code (TDD Red baseline) | `FR-DIS-01..03`, `FR-NET-04`, `NFR-SEC-02`, `WEB-DIS-S1..S4` | `src/app/disruptions/*.spec.ts`, `src/app/ops/disruptions/*.spec.ts` | Team sign-off on specification | Tests fail against missing disruption modules; baseline recorded in `validation.md` | Pending |
| `WEB-DIS-T02` | Implement `disruption.models.ts`, `DisruptionsApi`, `ActiveDisruptionsBanner`, and `TripDisruptionBadge`, wiring overlays into `network-consultation` pages (`WEB-DIS-S2`) | `FR-NET-04`, `WEB-DIS-S2` | `src/app/disruptions/`, `src/app/network/` | `WEB-DIS-T01`, `WEB-NET-T03` | Vitest tests verify cancelled, delayed (`+N min`), and skipped stop rendering | Pending |
| `WEB-DIS-T03` | Implement `StaffDisruptionsPage` and scope-adaptive `DisruptionFormPage` (UTC conversion, conditional `DelayMinutes`, multi-stop `Diversion`, close + `409` handling) | `FR-DIS-01..03`, `FR-OPS-04`, `NFR-SEC-02`, `WEB-DIS-S1`, `WEB-DIS-S3`, `WEB-DIS-S4` | `src/app/ops/disruptions/`, `src/app/app.routes.ts` | `WEB-DIS-T02`, `WEB-ACC-T04` | Vitest tests pass `WEB-DIS-S1..S4`; `ng build` passes with 0 errors | Pending |
| `WEB-DIS-T04` | Add Playwright E2E test verifying Staff registers/closes a disruption and Visitor sees/loses the overlay on `/network` | `FR-DIS-01..02`, `FR-NET-04` | `e2e/disruptions.spec.ts` | `WEB-DIS-T03` | E2E passes against running `metro-core` + `metro-web` | Pending |
| `WEB-DIS-T05` | (Unblocked 2026-12-03: `Q-03` and `Q-04` accepted.) Add staff UI preview indicator showing when an update or schedule change will trigger passenger notifications per confirmed thresholds | `FR-OPS-04`, `FR-SUB-04` | `src/app/ops/disruptions/disruption-form.page.ts` | `WEB-DIS-T03`, team decisions on `Q-03` and `Q-04` | Unit test verifies exact UI helper copy for confirmed thresholds | Pending |
