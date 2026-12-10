# Implementation and Validation Tasks — `accounts-access` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/accounts-access/`
- **Traces to:** `FR-ACC-01`, `FR-ACC-02`, `FR-ACC-03`, `NFR-SEC-01`, `NFR-SEC-02`, `ADR-003`, `ADR-004`

## Current integration status — 2026-12-10

| Current path | Evidence | State / remaining work |
| --- | --- | --- |
| `WEB-API-T02` | `src/app/core/auth-session.ts`, `auth.interceptor.ts`, `auth.guards.ts`, `src/app/pages/auth.page.ts` | Registration, login, current-user lookup, logout, in-memory session, and route guards are wired. Session refresh after reload and staff user management are not implemented. |
| Verification | `src/app/core/auth-session.spec.ts`, `src/app/app.spec.ts` | Automated suite passes; live browser/backend authentication and end-to-end authorization remain unverified. |

The detailed tasks below describe the original module-specific acceptance plan. Their `Pending` values refer to those exact scenario tests and components, not absence of the shared-app integration above.

| Task ID | Description | Requirement(s) / Scenario(s) | Area / Files | Depends On | Verifiable Completion Condition | Status |
| --- | --- | --- | --- | --- | --- | :---: |
| `WEB-ACC-T01` | Align steering conventions and `ADR-003` to canonical `Passenger`/`Staff` roles | `FR-ACC-02`, `CON-PRC-04` | `.ai/steering/conventions.md`, `docs/adr/ADR-003*` | — | 0 legacy `master`/`client` role strings in steering/docs | Done |
| `WEB-ACC-T02` | Configure Nginx `/api/` proxy (`API_UPSTREAM`, 5 s timeout) and `/health` JSON with `APP_VERSION` for VM deployment (remove GitHub Pages) | `CON-DEP-01..02`, `CON-CI-02`, `NFR-OBS-01`, `ADR-004` | `Dockerfile`, `nginx.conf`, `docker-compose.{dev,prod}.yml`, `.github/workflows/*` | — | Build, Vitest, Prettier, strict `tsc`, and `docker compose config` pass; 0 GitHub Pages refs | Done |
| `WEB-ACC-T03` | Write failing Vitest unit tests for `AuthSession`, `authInterceptor` (`401` refresh + logout), `roleGuard('Staff')`, and `RegisterPage`/`LoginPage` error mapping (`WEB-ACC-S1..S4`) before UI code (TDD Red baseline) | `FR-ACC-01..03`, `NFR-SEC-02`, `WEB-ACC-S1..S4` | `src/app/auth/*.spec.ts` | Team sign-off on specification | Tests fail against missing `src/app/auth/` module; baseline recorded in `validation.md` | Pending |
| `WEB-ACC-T04` | Implement `UserRole`, `AuthSession` (Signals), `AuthApi`, `authInterceptor`, and `provideHttpClient` in `app.config.ts` | `FR-ACC-01`, `FR-ACC-02`, `FR-ACC-03`, `WEB-ACC-S4` | `src/app/auth/`, `src/app/app.config.ts` | `WEB-ACC-T03` | Vitest tests verify Bearer attachment, refresh retry, and logout on failed refresh | Pending |
| `WEB-ACC-T05` | Implement standalone `LoginPage`, `RegisterPage`, `ProfilePage`, `authGuard`, `roleGuard('Staff')`, and role-aware `AppShell` navigation | `FR-ACC-01..03`, `NFR-SEC-01`, `NFR-SEC-02`, `WEB-ACC-S1..S3` | `src/app/auth/`, `src/app/app.routes.ts` | `WEB-ACC-T04` | Vitest tests pass `WEB-ACC-S1..S3`; `ng build` succeeds with 0 errors | Pending |
| `WEB-ACC-T06` | Add Playwright E2E flow covering visitor registration, login, `Passenger` blocked on `/staff/*`, and `Staff` access against Dev VM | `FR-ACC-01..02`, `NFR-SEC-02`, `CON-TST-01` | `e2e/auth.spec.ts` | `WEB-ACC-T05` | E2E suite passes against containerized `metro-core` + `metro-web` | Pending |
| `WEB-ACC-T07` | (Unblocked 2026-12-03: `Q-ACC-01` accepted.) Implement Staff user-management deactivate/delete action in `StaffUsersPage` matching confirmed backend contract | `FR-ACC-02`, `FR-HIS-02` | `src/app/auth/staff-users.page.ts` | `WEB-ACC-T05`, team decision on `Q-ACC-01` | UI action and Vitest test match confirmed deactivate/delete semantics | Pending |
