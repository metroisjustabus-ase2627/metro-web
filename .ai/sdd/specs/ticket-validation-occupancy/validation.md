# Validation — `ticket-validation-occupancy`

- **Feature folder:** `.ai/sdd/specs/ticket-validation-occupancy/`
- **Status:** Specification drafted & AI-reviewed (pending team sign-off); **implementation and executable tests not yet started (TDD baseline)**.

## Scope and traceability

Selected complete scenario(s) for implementation: `WEB-VAL-S1` through `WEB-VAL-S3` (minimum first target: `WEB-VAL-S1` — simulated validator accepted, duplicate, and 5 rejection code states).

| Requirement / scenario | Task | Code location | Test identifier | Final result |
| --- | --- | --- | --- | :---: |
| `FR-VAL-01..04` (`WEB-VAL-S1`) | `WEB-VAL-T01`, `WEB-VAL-T03`, `WEB-VAL-T04`, `WEB-VAL-T05` (Blocked) | Not implemented yet (`src/app/ops/validations/`) | `WEB_VAL_S1_ValidatorAcceptedDuplicateAnd5Rejections` (planned) | **Not run** (`WEB-VAL-T05` **Blocked** by `Q-01`) |
| `FR-OCC-01..03` (`WEB-VAL-S2`) | `WEB-VAL-T01..04` | Not implemented yet (`src/app/validations/`, `src/app/ops/validations/`) | `WEB_VAL_S2_OccupancyExactForStaffLevelForPassenger` (planned) | **Not run** |
| `NFR-SEC-02` (`WEB-VAL-S3`) | `WEB-VAL-T01`, `WEB-VAL-T03` | Not implemented yet (`src/app/app.routes.ts`) | `WEB_VAL_S3_PassengerBlockedFromValidatorAndOccupancy` (planned) | **Not run** |

## Execution evidence

Working directory and prerequisites: `metro-web` repository root (Node 24, Angular 22, Vitest 5).

- Initial command: *Not run — pending team sign-off on specification artifacts (`VAL-D1`, `VAL-D2`, `Q-01`) and creation of `WEB-VAL-T01` failing Vitest tests.*
  Result: No validation or occupancy components exist in `src/app/` yet; no feature tests executed.
- Final command(s): *Not run.*
  Result: Pending TDD implementation and test execution.

## AI assistance and human decisions

- Tool/model and representative instruction(s): Antigravity (`Gemini 2.5 Pro`) created the frontend validation baseline for `ticket-validation-occupancy`.
- Human review and significant decision(s): Pending human team sign-off on `VAL-D1`, `VAL-D2`, and `Q-01`.
- Artifact refinements, if any: Enforced strict server-computed `OccupancyLevel` display and blocked `WEB-VAL-T05` on `Q-01`.

## Limitations and reflection

- Feature is at the pre-implementation validation-baseline stage; awaiting confirmation of `VAL-D1`/`VAL-D2` and `Q-01` before starting `WEB-VAL-T03`/`WEB-VAL-T05`.
