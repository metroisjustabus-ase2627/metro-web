# Validation — `network-consultation`

## Current verification — 2026-12-10

| Check | Result |
| --- | --- |
| `npm run format` / `npm run format:check` | Passed; Prettier completed and all source files are formatted. |
| `npx --prefix metro-web tsc --noEmit -p metro-web/tsconfig.app.json` | Passed with no diagnostics. |
| `npm run build` | Passed; Angular reported stylesheet-budget warnings only. |
| `npm run test:ci` | Passed: 5 files, 10 tests; `network.page.spec.ts` passed. |
| `npm audit` | Passed: 0 vulnerabilities after the Vite override. |
| Browser/backend E2E | Not run; user will perform the browser check. |

The original TDD planning and baseline notes below are historical. Current partial implementation status is recorded above and in `.status`; live Core queries and degraded-service behavior remain unverified.

- **Feature folder:** `.ai/sdd/specs/network-consultation/`
- **Status:** Specification drafted & AI-reviewed (team sign-off 2026-12-03; see `.ai/sdd/decision-log.md`); **implementation and executable tests not yet started (TDD baseline)**.

## Scope and traceability

Selected complete scenario(s) for implementation: `WEB-NET-S1` through `WEB-NET-S4` (minimum first target: `WEB-NET-S1` and `WEB-NET-S2` — anonymous line/stop timetable consultation).

| Requirement / scenario | Task | Code location | Test identifier | Final result |
| --- | --- | --- | --- | :---: |
| `FR-NET-01` (`WEB-NET-S1`) | `WEB-NET-T01`, `WEB-NET-T02`, `WEB-NET-T03` | Not implemented yet (`src/app/network/`) | `WEB_NET_S1_AnonymousLineListing` (planned) | **Not run** |
| `FR-NET-02` (`WEB-NET-S2`) | `WEB-NET-T01..03` | Not implemented yet (`src/app/network/`) | `WEB_NET_S2_LineAndStopTripsByDate` (planned) | **Not run** |
| `FR-NET-03` (`WEB-NET-S3`) | `WEB-NET-T01..03` | Not implemented yet (`src/app/network/`) | `WEB_NET_S3_TripDetailAnd404State` (planned) | **Not run** |
| `NFR-AV-01` (`WEB-NET-S4`) | `WEB-NET-T04` | Not implemented yet (`e2e/`) | `WEB_NET_S4_ConsultationWorksWhenNotificationsDown` (planned) | **Not run** |

## Execution evidence

Working directory and prerequisites: `metro-web` repository root (Node 24, Angular 22, Vitest 5).

- Initial command: *Not run — team sign-off done 2026-12-03; awaiting creation of `WEB-NET-T01` failing Vitest tests.*
  Result: No `src/app/network/` files exist yet; no feature tests executed.
- Final command(s): *Not run.*
  Result: Pending TDD implementation and test execution.

## AI assistance and human decisions

- Tool/model and representative instruction(s): Antigravity (`Gemini 2.5 Pro`) created the initial validation baseline aligned with `metro-core` `network-consultation`.
- Human review and significant decision(s): Team sign-off 2026-12-03: `NC-D1`, `NC-D2`, `NC-Q1`, and `NC-Q2` accepted as proposed (`.ai/sdd/decision-log.md`).
- Artifact refinements, if any: Reserved disruption and occupancy DTO slots to prevent breaking UI models when dependent slices land.

## Limitations and reflection

- Feature is at the pre-implementation validation-baseline stage; blocking `WEB-NET-T03` prevents coding route parameters or stop screens before cross-repo contracts are finalized.
