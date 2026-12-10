# Specification Review — `accounts-access` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/accounts-access/`
- **Reviewed artifacts:** `requirements.md`, `design.md`, `tasks.md`, `docs/spec/requirements.md` v2, `.ai/steering/*`

## 1. Review Findings and Human Decisions

| Finding | Identified by (AI/Human) | Decision (accept/reject/defer) | Justification |
| --- | :---: | :---: | --- |
| **F1 — Steering role mismatch:** `.ai/steering/conventions.md` previously referenced `client`/`master`, conflicting with `docs/spec/requirements.md` (`Passenger`/`Staff`). | Human + AI | **Accept** | Updated `conventions.md` and mirrored `ADR-003` so Angular guards use `'Passenger' \| 'Staff'` directly. |
| **F2 — GitHub Pages breaks API proxy & Build Only Once:** Deploying `metro-web` to GitHub Pages with `--base-href "/metro-web/"` prevented containerized VM deployment and relative `/api/` proxying. | Human + AI | **Accept** | Removed GitHub Pages; configured Nginx `envsubst` (`API_UPSTREAM`) + JSON `/health` with `APP_VERSION` (`ADR-004`). |
| **F3 — Missing `FR-ACC-03`, `NFR-SEC-01`, refresh-token scenario, and `Q-ACC-01` blocker:** Earlier draft omitted self-profile/ownership UX (`FR-ACC-03`), password-handling UX (`NFR-SEC-01`), token refresh failure (`WEB-ACC-S4`), and did not mark Staff user deletion blocked on `Q-ACC-01`. | AI (Gemini 2.5 Pro) | **Proposed: accept / Defer (`Q-ACC-01`)** | Added singular rows for `FR-ACC-03` & `NFR-SEC-01`, added `WEB-ACC-S4`, added `.status` gate, and marked `WEB-ACC-T07` `Blocked` by `Q-ACC-01`. |

## 2. Feature-Level Traceability Matrix

| Project source or documented assumption | Requirement ID | Design element | Task ID | Acceptance criterion |
| --- | --- | --- | --- | --- |
| `SRC-07`, `ADR-003` | `FR-ACC-01` | `RegisterPage`, `AuthApi.register` | `WEB-ACC-T03`, `WEB-ACC-T04`, `WEB-ACC-T05`, `WEB-ACC-T06` | Submitting email+password creates `Passenger` and renders `409` cleanly in English (`WEB-ACC-S1`) |
| `SRC-07`, `SRC-08`, `D-06`, `ADR-003`, `Q-ACC-01` | `FR-ACC-02` | `UserRole`, `AuthSession`, `LoginPage`, `authInterceptor`, `StaffUsersPage` | `WEB-ACC-T01`, `WEB-ACC-T03..07` | Canonical `'Passenger'`/`'Staff'` navigation, uniform `401` error, single refresh retry (`WEB-ACC-S2..S4`) |
| `SRC-04`, `SRC-07` | `FR-ACC-03` | `ProfilePage` (`/api/v1/users/me`), `authGuard` | `WEB-ACC-T04`, `WEB-ACC-T05` | Signed-in passenger sees only own profile; `403` handled cleanly (`WEB-ACC-S4`) |
| `SRC-07`, `WEB-ACC-D1` | `NFR-SEC-01` | Masked password inputs, no plaintext storage, in-memory token | `WEB-ACC-T04`, `WEB-ACC-T05` | Passwords never persisted in `localStorage`/logs (`WEB-ACC-S1`) |
| `SRC-08`, `ADR-003` | `NFR-SEC-02` | `roleGuard('Staff')`, `authInterceptor` `401`/`403` handling | `WEB-ACC-T03`, `WEB-ACC-T05`, `WEB-ACC-T06` | `Passenger` redirected from `/staff/*`; backend `403` remains authoritative (`WEB-ACC-S2`) |

## 3. Testability Challenge

Target requirement: **`FR-ACC-02` / `NFR-SEC-02`** (canonical role guard and auth error handling) — 3 verifiable scenarios without inventing new business rules:

1. **Passenger denied on Staff route:** `roleGuard('Staff')` denies activation and redirects when `AuthSession.role()` is `'Passenger'`.
2. **Staff allowed on Staff route:** `roleGuard('Staff')` allows navigation when `AuthSession.role()` is `'Staff'`.
3. **Duplicate registration feedback:** `RegisterPage` displays `"Email is already registered."` when `POST /api/v1/users` returns `409 Conflict`.

## 4. Short AI-Use Record

- **Initial review (2026-11-24):** Antigravity agent following `.ai/prompts/03-roles-vm-cicd-artifacts-alignment.md`; human approved role canonicalization and removal of GitHub Pages (`F1`, `F2`).
- **Second audit (2026-11-29):** Antigravity (`Gemini 2.5 Pro`) aligned `metro-web` `accounts-access` with `metro-core` specifications, added User Stories/Context, Design Alternatives, `.status` gate, `WEB-ACC-S4`, and `WEB-ACC-T07` (blocked by `Q-ACC-01` until the 2026-12-03 sign-off).
- **Team sign-off 2026-12-03:** all findings above and all decisions in `requirements.md` §4 accepted as proposed (`.ai/sdd/decision-log.md`).
