# Validation — `tickets`

- **Feature folder:** `.ai/sdd/specs/tickets/`
- **Status:** Specification drafted & AI-reviewed (pending team sign-off); **implementation and executable tests not yet started (TDD baseline)**.

## Scope and traceability

Selected complete scenario(s) for implementation: `WEB-TKT-S1` through `WEB-TKT-S4` (minimum first target: `WEB-TKT-S1` — retry-safe simulated checkout reusing `Idempotency-Key`).

| Requirement / scenario | Task | Code location | Test identifier | Final result |
| --- | --- | --- | --- | :---: |
| `FR-TKT-03`, `FR-TKT-04` (`WEB-TKT-S1`) | `WEB-TKT-T01`, `WEB-TKT-T02`, `WEB-TKT-T04` | Not implemented yet (`src/app/tickets/`) | `WEB_TKT_S1_RetryReusesIdempotencyKey` (planned) | **Not run** |
| `FR-TKT-01`, `FR-TKT-02` (`WEB-TKT-S2`) | `WEB-TKT-T01..04` | Not implemented yet (`src/app/ops/tickets/`, `src/app/tickets/`) | `WEB_TKT_S2_WithdrawnTypeReturns409Notice` (planned) | **Not run** |
| `FR-TKT-05`, `FR-TKT-06` (`WEB-TKT-S3`) | `WEB-TKT-T01`, `WEB-TKT-T05`, `WEB-TKT-T06` (Blocked) | Not implemented yet (`src/app/tickets/`) | `WEB_TKT_S3_WalletRendersStatesAndUnlimited` (planned) | **Not run** (`WEB-TKT-T06` **Blocked** by `Q-01`) |
| `FR-ACC-03`, `NFR-SEC-02` (`WEB-TKT-S4`) | `WEB-TKT-T01`, `WEB-TKT-T03`, `WEB-TKT-T05` | Not implemented yet (`src/app/tickets/`) | `WEB_TKT_S4_OtherPassengerTicket403` (planned) | **Not run** |

## Execution evidence

Working directory and prerequisites: `metro-web` repository root (Node 24, Angular 22, Vitest 5).

- Initial command: *Not run — pending team sign-off on specification artifacts and creation of `WEB-TKT-T01` failing Vitest tests.*
  Result: No `src/app/tickets/` files exist yet; no feature tests executed.
- Final command(s): *Not run.*
  Result: Pending TDD implementation and test execution.

## AI assistance and human decisions

- Tool/model and representative instruction(s): Antigravity (`Gemini 2.5 Pro`) created the frontend validation baseline for `tickets`.
- Human review and significant decision(s): Pending team sign-off on `TKT-D3`, `TKT-D4`, and `Q-01`.
- Artifact refinements, if any: Enforced client `Idempotency-Key` retention across timeout retries and blocked `WEB-TKT-T06` on `Q-01`.

## Limitations and reflection

- Feature is at the pre-implementation validation-baseline stage; core catalog/wallet/checkout tasks can begin after team sign-off while `WEB-TKT-T06` awaits `Q-01`.
