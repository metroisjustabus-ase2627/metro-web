# Validation — `network-consultation`

- **Feature folder:** `.ai/sdd/specs/network-consultation/`
- **Status:** Specification drafted & AI-reviewed (pending team sign-off); **implementation and executable tests not yet started (TDD baseline)**.

## Scope and traceability

Selected complete scenario(s) for implementation: `WEB-NET-S1` through `WEB-NET-S4` (minimum first target: `WEB-NET-S1` and `WEB-NET-S2` — anonymous line/stop timetable consultation).

| Requirement / scenario | Task | Code location | Test identifier | Final result |
| --- | --- | --- | --- | :---: |
| `FR-NET-01` (`WEB-NET-S1`) | `WEB-NET-T01`, `WEB-NET-T02`, `WEB-NET-T03` (Blocked) | Not implemented yet (`src/app/network/`) | `WEB_NET_S1_AnonymousLineListing` (planned) | **Blocked** (`NC-D1`, `NC-D2`, `NC-Q1`, `NC-Q2`) |
| `FR-NET-02` (`WEB-NET-S2`) | `WEB-NET-T01..03` (`WEB-NET-T03` Blocked) | Not implemented yet (`src/app/network/`) | `WEB_NET_S2_LineAndStopTripsByDate` (planned) | **Blocked** (`NC-D1`, `NC-Q1`, `NC-Q2`) |
| `FR-NET-03` (`WEB-NET-S3`) | `WEB-NET-T01..03` (`WEB-NET-T03` Blocked) | Not implemented yet (`src/app/network/`) | `WEB_NET_S3_TripDetailAnd404State` (planned) | **Blocked** (`NC-D1`) |
| `NFR-AV-01` (`WEB-NET-S4`) | `WEB-NET-T04` | Not implemented yet (`e2e/`) | `WEB_NET_S4_ConsultationWorksWhenNotificationsDown` (planned) | **Not run** |

## Execution evidence

Working directory and prerequisites: `metro-web` repository root (Node 24, Angular 22, Vitest 5).

- Initial command: *Not run — pending team sign-off on `NC-D1`, `NC-D2`, `NC-Q1`, `NC-Q2` and creation of `WEB-NET-T01` failing Vitest tests.*
  Result: No `src/app/network/` files exist yet; no feature tests executed.
- Final command(s): *Not run.*
  Result: Pending TDD implementation and test execution.

## AI assistance and human decisions

- Tool/model and representative instruction(s): Antigravity (`Gemini 2.5 Pro`) created the initial validation baseline aligned with `metro-core` `network-consultation`.
- Human review and significant decision(s): Pending team sign-off on `NC-D1`, `NC-D2`, `NC-Q1`, and `NC-Q2`.
- Artifact refinements, if any: Reserved disruption and occupancy DTO slots to prevent breaking UI models when dependent slices land.

## Limitations and reflection

- Feature is at the pre-implementation validation-baseline stage; blocking `WEB-NET-T03` prevents coding route parameters or stop screens before cross-repo contracts are finalized.
