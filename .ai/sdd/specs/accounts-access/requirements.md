# Feature Specification — `accounts-access` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/accounts-access/`
- **Parent system spec:** `docs/spec/requirements.md` v2 (`FR-ACC-01`, `FR-ACC-02`, `FR-ACC-03`, `NFR-SEC-01`, `NFR-SEC-02`; decision `D-06`)
- **Related ADRs:** `docs/adr/ADR-003-canonical-roles-and-authorization.md`, `docs/adr/ADR-004-vm-deployment-and-ci-cde-cd-separation.md`, `docs/adr/ADR-005-specifications-artifacts-vs-prompts.md`
- **Status:** Approved 2026-12-03 — team sign-off: proposals by Pepe and Daniel accepted by Filippo (majority of the team); see `.ai/sdd/decision-log.md`

## 1. Feature Description, User Stories, and Context

Frontend authentication, passenger self-registration, Signal-based session state, HTTP Bearer token & refresh interceptor, self-profile view, and canonical role-based route guards (`Passenger` vs. `Staff`) consuming `metro-core` `/api/v1/login` and `/api/v1/users`.

### User Stories
- **US-WEB-ACC-01:** As a **Visitor**, I want to register a `Passenger` account with e-mail and password (and optional profile details) through a clean web form, so that I can log in and manage tickets and subscriptions.
- **US-WEB-ACC-02:** As a **Passenger** or **Operational staff** member, I want to sign in, have my session refreshed automatically, and see navigation tailored to my canonical role (`Passenger` or `Staff`), so that I reach only my permitted areas.
- **US-WEB-ACC-03:** As **Operational staff**, I want an admin user-management view to create `Staff` accounts and manage users while passengers and anonymous visitors are blocked from `/staff/*` routes.

### Supporting Project Statement Passages (`v1.1`, 2026-11-17)
- **Technical Description §4 (tickets) [`SRC-04`]:** *"acquire tickets and consult the tickets associated with their account"*.
- **Technical Description §7 (accounts, subscriptions) [`SRC-07`]:** *"determine which passengers are affected and notify them"*; *"control their subscriptions and notification preferences"*.
- **Technical Description §8 (operational staff) [`SRC-08`]:** *"maintain network and schedules, manage ticket information and disruptions"*.

### Actors, Inputs, Outputs, and External Dependencies
- **Actors:** `Visitor` (anonymous `/register`, `/login`), `Passenger` (authenticated `/profile`, passenger navigation), `Operational staff` (authenticated `/staff/users`, staff navigation).
- **Inputs:** E-mail, password, optional `Name`/`Document`/`Phone`, JWT access/refresh tokens returned by `metro-core`.
- **Outputs:** Relative HTTP/JSON requests to `/api/v1/users`, `/api/v1/users/me`, `/api/v1/login`, `/api/v1/login/refresh`, `/api/v1/login/logout`; accessible UI states (loading, validation feedback, English API error alerts, role-scoped navigation).
- **External components / interfaces:** `metro-core` via Nginx reverse proxy (`/api/` -> `API_UPSTREAM`, `ADR-004`). Never calls PostgreSQL or RabbitMQ directly.

### Scope and Boundaries
- **In scope:** Standalone `LoginPage`, `RegisterPage`, `ProfilePage`, staff user-management view, `AuthSession` Signals store, `AuthApi`, `authInterceptor`, `authGuard`, `roleGuard('Staff')`, and English error handling (`FR-ACC-01..03`, `NFR-SEC-01..02` client UX).
- **Out of scope:** Social login / external IdP, staff self-registration (`docs/spec/requirements.md` §7), server-side password hashing or DB role checks (enforced authoritatively in `metro-core`).

## 2. Requirements (EARS + Origin, ISO/IEC/IEEE 29148)

| ID | Statement (EARS) | Source | Origin | Pri |
| --- | --- | --- | :---: | :---: |
| `FR-ACC-01` | The web app shall provide a `/register` form accepting e-mail and password (optional `Name`, `Document`, `Phone`), submitting `POST /api/v1/users`, and rendering HTTP `400` validation errors or `409 Conflict` (`"Email is already registered."`) cleanly in English. | SRC-07 | S | Must |
| `FR-ACC-02` | The web app shall provide a `/login` form (`POST /api/v1/login`), store session state via Angular Signals (`UserRole = 'Passenger' \| 'Staff'`), rotate tokens on `401` via `POST /api/v1/login/refresh`, and allow only authenticated `Staff` users to create `Staff` accounts in `/staff/users`. | SRC-07, SRC-08 | D + T (D-06, ADR-003) | Must |
| `FR-ACC-03` | While authenticated as `Passenger`, the web app shall display only the signed-in user's profile (`GET /api/v1/users/me`) and account-scoped routes, handling backend `403 Forbidden` responses gracefully without leaking another user's data. | SRC-04, SRC-07 | D | Must |
| `NFR-SEC-01` | On `/register` and `/login`, the web app shall mask password inputs (`type="password"`), never log or persist plaintext passwords in browser storage, and surface `metro-core` password-policy hints (>=8 chars, upper, lower, digit) as client UX guidance while relying on server validation. | SRC-07 | D | Must |
| `NFR-SEC-02` | Route guards shall redirect unauthenticated users away from protected routes to `/login` and block `Passenger` users from `/staff/*` routes, while treating backend `401`/`403` responses as authoritative (`Principles #3`). | SRC-08 | D + T (ADR-003) | Must |

## 3. Acceptance Scenarios (Given / When / Then)

```gherkin
Scenario: WEB-ACC-S1 — Visitor registers with e-mail and password only and handles 409 conflict (FR-ACC-01, NFR-SEC-01)
  Given an unauthenticated Visitor on "/register"
  When the Visitor submits valid e-mail and strong password
  Then AuthApi sends POST /api/v1/users with only email and password (never storing the password locally)
  When metro-core returns 409 Conflict with "Email is already registered."
  Then the form renders that exact English error message without clearing the e-mail input

Scenario: WEB-ACC-S2 — Role guard blocks Passenger from /staff/* routes using canonical role (FR-ACC-02, NFR-SEC-02, ADR-003)
  Given AuthSession holds an authenticated session with role "Passenger"
  When the user navigates to "/staff/network" or "/staff/users"
  Then roleGuard("Staff") denies activation and redirects to "/" with an accessible permission notice
  When AuthSession holds role "Staff"
  Then roleGuard("Staff") allows navigation

Scenario: WEB-ACC-S3 — Failed login renders uniform English error without leaking HTTP internals (FR-ACC-02)
  Given a user submits invalid credentials on "/login"
  When metro-core returns 401 Unauthorized
  Then the UI displays a clear English invalid-credentials message and no raw stack trace or status dump

Scenario: WEB-ACC-S4 — Token refresh retries failed 401 request once and logs out on refresh failure (FR-ACC-02, FR-ACC-03)
  Given an authenticated user with an expired access token and valid refresh token
  When an API call returns 401 Unauthorized
  Then authInterceptor calls POST /api/v1/login/refresh once and replays the original request with the new Bearer token
  When refresh itself returns 401 Unauthorized
  Then AuthSession clears session state and redirects to "/login"
```

## 4. Assumptions, Team Decisions, and Open Questions

| ID | Type | Statement | Reason | Status |
| --- | --- | --- | --- | --- |
| `ADR-003` | Decision | Angular types and guards use strict union `UserRole = 'Passenger' \| 'Staff'` with zero legacy `client`/`master` translation. | Eliminates cross-repo vocabulary drift (SDD Rule #1). | Confirmed (`ADR-003`) |
| `WEB-ACC-D1` | Decision | Access token is held in memory (`AuthSession` signal) and never written to `localStorage`; refresh token handling matches `metro-core` token contract (or `sessionStorage` fallback if reload persistence is required before HttpOnly cookies). | Minimizes XSS token-exfiltration surface (`.ai/steering/conventions.md`). | Accepted 2026-12-03 (as proposed) |
| `Q-ACC-01` | Open Question | Shared with `metro-core`: should `/staff/users` show a "Deactivate" action (`IsActive = false`) instead of hard-deleting users who may have ticket/validation history? | Must match backend `DELETE` vs deactivate decision (`FR-HIS-02`). | Accepted 2026-12-03: deactivate only; hard delete blocked for users with history |
