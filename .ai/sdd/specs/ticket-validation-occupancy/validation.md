# Validation — `ticket-validation-occupancy`

## Current verification — 2026-12-10

| Check | Result |
| --- | --- |
| `npm run format` / `npm run format:check` | Passed; Prettier completed and all source files are formatted. |
| `npx --prefix metro-web tsc --noEmit -p metro-web/tsconfig.app.json` | Passed with no diagnostics. |
| `npm run build` | Passed; Angular reported stylesheet-budget warnings only. |
| `npm run test:ci` | Passed: 5 files, 10 tests; a validation payload and Staff form rendering are covered. |
| `npm audit` | Passed: 0 vulnerabilities after the Vite override. |
| Browser/backend E2E | Not run; user will perform the browser check. |

The original TDD planning and baseline notes below are historical. Current partial implementation status is recorded above and in `.status`; live ticket validation and occupancy behavior remain unverified.

- **Feature folder:** `.ai/sdd/specs/ticket-validation-occupancy/`
- **Status:** Specification drafted & AI-reviewed (team sign-off 2026-12-03; see `.ai/sdd/decision-log.md`); **implementation and executable tests not yet started (TDD baseline)**.

## Scope and traceability

Selected complete scenario(s) for implementation: `WEB-VAL-S1` through `WEB-VAL-S3` (minimum first target: `WEB-VAL-S1` — simulated validator accepted, duplicate, and 5 rejection code states).

| Requirement / scenario | Task | Code location | Test identifier | Final result |
| --- | --- | --- | --- | :---: |
| `FR-VAL-01..04` (`WEB-VAL-S1`) | `WEB-VAL-T01`, `WEB-VAL-T03`, `WEB-VAL-T04`, `WEB-VAL-T05` | Not implemented yet (`src/app/ops/validations/`) | `WEB_VAL_S1_ValidatorAcceptedDuplicateAnd5Rejections` (planned) | **Not run** |
| `FR-OCC-01..03` (`WEB-VAL-S2`) | `WEB-VAL-T01..04` | Not implemented yet (`src/app/validations/`, `src/app/ops/validations/`) | `WEB_VAL_S2_OccupancyExactForStaffLevelForPassenger` (planned) | **Not run** |
| `NFR-SEC-02` (`WEB-VAL-S3`) | `WEB-VAL-T01`, `WEB-VAL-T03` | Not implemented yet (`src/app/app.routes.ts`) | `WEB_VAL_S3_PassengerBlockedFromValidatorAndOccupancy` (planned) | **Not run** |

## Execution evidence

Working directory and prerequisites: `metro-web` repository root (Node 24, Angular 22, Vitest 5).

- Initial command: *Not run — team sign-off done 2026-12-03; awaiting creation of `WEB-VAL-T01` failing Vitest tests.*
  Result: No validation or occupancy components exist in `src/app/` yet; no feature tests executed.
- Final command(s): *Not run.*
  Result: Pending TDD implementation and test execution.

## AI assistance and human decisions

- Tool/model and representative instruction(s): Antigravity (`Gemini 2.5 Pro`) created the frontend validation baseline for `ticket-validation-occupancy`.
- Human review and significant decision(s): Pending human team sign-off on `VAL-D1`, `VAL-D2`, and `Q-01`.
- Artifact refinements, if any: Enforced strict server-computed `OccupancyLevel` display and blocked `WEB-VAL-T05` on `Q-01`.

## Limitations and reflection

- Feature is at the pre-implementation validation-baseline stage; awaiting confirmation of `VAL-D1`/`VAL-D2` and `Q-01` before starting `WEB-VAL-T03`/`WEB-VAL-T05`.
