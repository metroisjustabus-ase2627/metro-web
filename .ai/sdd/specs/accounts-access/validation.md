# Validation — `accounts-access`

## Current verification — 2026-12-10

| Check | Result |
| --- | --- |
| `npm run format` / `npm run format:check` | Passed; Prettier completed and all source files are formatted. |
| `npx --prefix metro-web tsc --noEmit -p metro-web/tsconfig.app.json` | Passed with no diagnostics. |
| `npm run build` | Passed; Angular reported stylesheet-budget warnings only. |
| `npm run test:ci` | Passed: 5 files, 10 tests; includes `auth-session.spec.ts` and `app.spec.ts`. |
| `npm audit` | Passed: 0 vulnerabilities after the Vite override. |
| Browser/backend E2E | Not run; user will perform the browser check. |

The original TDD planning and baseline notes below are historical. Current partial implementation status is recorded above and in `.status`; automated checks do not prove live authentication or authorization behavior.

- **Feature folder:** `.ai/sdd/specs/accounts-access/`
- **Last updated:** 2026-11-29

## Scope and traceability

Selected complete scenario(s): Baseline infrastructure/steering alignment (`WEB-ACC-T01`, `WEB-ACC-T02`) verified; Angular authentication UI scenarios `WEB-ACC-S1` through `WEB-ACC-S4` (`WEB-ACC-T03..T06`) not yet implemented; `WEB-ACC-T07` unblocked 2026-12-03 (`Q-ACC-01` accepted).

| Requirement / scenario | Task | Code location | Test identifier | Final result |
| --- | --- | --- | --- | :---: |
| `FR-ACC-02`, `CON-PRC-04` | `WEB-ACC-T01` | `.ai/steering/conventions.md`, `docs/adr/ADR-003*` | Steering & ADR inspection (`Passenger`/`Staff` only) | **Pass** |
| `CON-DEP-01..02`, `CON-CI-02`, `NFR-OBS-01` | `WEB-ACC-T02` | `Dockerfile`, `nginx.conf`, `docker-compose.{dev,prod}.yml`, `.github/workflows/*` | `npm run build`, `npm run format:check`, `npx tsc --noEmit`, workflow audit | **Pass** |
| `FR-ACC-01`, `NFR-SEC-01` (`WEB-ACC-S1`) | `WEB-ACC-T03`, `WEB-ACC-T04`, `WEB-ACC-T05` | Not implemented yet (`src/app/auth/`) | `WEB_ACC_S1_RegisterMinimalAndHandle409` (planned) | **Not run** |
| `FR-ACC-02`, `NFR-SEC-02` (`WEB-ACC-S2`, `WEB-ACC-S3`) | `WEB-ACC-T03`, `WEB-ACC-T05`, `WEB-ACC-T06` | Not implemented yet (`src/app/auth/`) | `WEB_ACC_S2_StaffRoleGuard`, `WEB_ACC_S3_LoginErrorHandling` (planned) | **Not run** |
| `FR-ACC-02`, `FR-ACC-03` (`WEB-ACC-S4`) | `WEB-ACC-T03`, `WEB-ACC-T04` | Not implemented yet (`src/app/auth/auth.interceptor.ts`) | `WEB_ACC_S4_TokenRefreshAndLogoutOnFailure` (planned) | **Not run** |
| `FR-ACC-02`, `FR-HIS-02` (`Q-ACC-01`) | `WEB-ACC-T07` | Not implemented yet (`src/app/auth/staff-users.page.ts`) | Not implemented yet | **Not run** |

## Execution evidence

Working directory and prerequisites: `metro-web` repository root (Node 24, Angular 22.2.1, Vitest 5).

- Initial command (2026-11-24 baseline): Legacy `metro-web` steering used `client`/`master` and CI deployed to GitHub Pages; Angular UI still contains starter `App` shell only (`src/app/app.ts`).
  Result: Steering/ADR/Docker/Nginx baseline remediated (`WEB-ACC-T01`, `WEB-ACC-T02`); no `src/app/auth/` module exists yet.
- Final command(s) (recorded 2026-11-24 and re-verified on `feature/sdd-specifications-and-fixes` 2026-11-29):
  - `npm run build`, `npm run format:check`, `npx tsc --noEmit -p tsconfig.app.json`, and `npm run test:ci` (starter `src/app/app.spec.ts`: 2/2 tests).
  Result: Baseline Angular build/format/typecheck healthy; feature auth tests `WEB-ACC-T03..T06` remain **Not run** until implementation starts.

## AI assistance and human decisions

- Tool/model and representative instruction(s): Antigravity (`Gemini 2.5 Pro`) aligned `accounts-access` SDD artifacts with `metro-core`, hardened `nginx.conf` timeout (`5s`), and added `.status` gate.
- Human review and significant decision(s): Pending human team sign-off on `WEB-ACC-D1` (in-memory token storage) and `Q-ACC-01` (user deactivation vs deletion).
- Artifact refinements, if any: Added `FR-ACC-03`, `NFR-SEC-01`, `WEB-ACC-S4`, and `WEB-ACC-T07` (`Blocked`).

## Limitations and reflection

- Only starter `App` shell tests exist in `src/app/app.spec.ts`; full auth UI screens and Playwright E2E (`WEB-ACC-T03..T06`) await team sign-off and TDD implementation.
