# Feature Design — `accounts-access` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/accounts-access/`
- **Traces to:** `FR-ACC-01`, `FR-ACC-02`, `FR-ACC-03`, `NFR-SEC-01`, `NFR-SEC-02`, `ADR-003`, `ADR-004`

## 1. Architecture, Models, and Component Responsibilities

Follows Angular 22 standalone, Signals-first conventions (`.ai/steering/conventions.md`, `.ai/steering/principles.md`):

- **Models (`src/app/auth/auth.models.ts`):**
  - `export type UserRole = 'Passenger' | 'Staff';`
  - Typed request/response DTOs matching `metro-core` OpenAPI v1 (`LoginRequest`, `LoginResponse`, `RegisterRequest`, `UserProfile`).
- **State & API (`src/app/auth/`):**
  - `AuthSession`: injectable Signals store (`user`, `role`, `accessToken`, `isAuthenticated`, `isStaff`, `isPassenger`) exposing `setSession()`, `clearSession()`.
  - `AuthApi`: typed `HttpClient` wrapper calling relative `/api/v1/login`, `/api/v1/login/refresh`, `/api/v1/login/logout`, `/api/v1/users`, `/api/v1/users/me`.
  - `authInterceptor`: functional `HttpInterceptorFn` attaching `Authorization: Bearer <token>` on `/api/` requests, serializing single-flight refresh on `401`, and clearing session on terminal `401`.
- **Routing & Guards (`src/app/auth/auth.guards.ts`, `src/app/app.routes.ts`):**
  - `authGuard`: redirects unauthenticated navigation to `/login?returnUrl=...`.
  - `roleGuard(expected: UserRole)`: enforces `AuthSession.role() === expected`; blocks `Passenger` from `/staff/*`.
- **Standalone Pages (`src/app/auth/`):**
  - `LoginPage`, `RegisterPage` (Signal Forms with accessible validation states), `ProfilePage`, `StaffUsersPage`, and role-aware `AppShell` navigation bar.

## 2. Interfaces, Cross-Boundary Interactions, and Sequence

| Boundary | Interaction Type | Protocol / Contract (`CON-ARC-04`) | Failure Case & Handling |
| --- | :---: | --- | --- |
| Browser -> `metro-web` Nginx -> `metro-core` (`/api/v1/login*`, `/api/v1/users*`) | Synchronous | HTTP/JSON (`OpenAPI v1`, relative `/api/v1/...`) | `400` -> field-level form errors; `401` -> single refresh attempt then redirect `/login`; `403` -> permission notice; `409` -> duplicate e-mail banner; `429` -> rate-limit retry notice; `5xx`/network timeout -> generic English error banner. |

```mermaid
sequenceDiagram
    participant U as Visitor / User
    participant UI as LoginPage / RegisterPage (Angular)
    participant INT as authInterceptor
    participant NGX as Nginx (/api/ proxy)
    participant API as metro-core

    U->>UI: Submit credentials / registration
    UI->>INT: HttpClient POST /api/v1/login
    INT->>NGX: POST /api/v1/login (X-Correlation-Id)
    NGX->>API: Proxy to API_UPSTREAM
    alt 200 OK
        API-->>UI: {accessToken, refreshToken, user(role)}
        UI->>UI: AuthSession.setSession() -> route by Passenger/Staff
    else 401 / 409 / 429
        API-->>UI: ProblemDetails / ApiResult error
        UI-->>U: Render accessible English error banner
    end
```

## 3. Design Decisions, Alternatives Considered, Assumptions, and Unresolved Questions

| Decision Area | Chosen Design | Alternative Considered | Rationale | Status |
| --- | --- | --- | --- | --- |
| API base URL (`ADR-004`) | Relative `/api/v1/...` proxied via Nginx `API_UPSTREAM` (`envsubst`) | Hardcoded `environment.prod.ts` API URL per env | Enforces Build Only Once across Local, Dev VM, and Prod VM without rebuilding Angular bundles | Confirmed (`ADR-004`) |
| Role typing (`ADR-003`) | Strict `'Passenger' \| 'Staff'` union | Map backend strings through frontend enum adapter | Zero drift with `metro-core` JWT claims and DB `CHECK` constraint | Confirmed (`ADR-003`) |
| Token storage (`WEB-ACC-D1`) | In-memory signal for access token | Plain `localStorage` for both access and refresh tokens | Limits XSS exposure while allowing refresh flow to restore session | Proposed — pending team review |
| Staff user deletion UI (`Q-ACC-01`) | Pending backend decision (`Deactivate` vs `Delete` button) | Render destructive delete immediately | Avoids UI contract mismatch with `FR-HIS-02` | Unresolved (`Q-ACC-01`, blocks `WEB-ACC-T07`) |

## 4. Failure Handling, Security, and Consistency Considerations

- **Server-side authority (`Principles #3`):** Guards improve UX only; `metro-core` `401`/`403` responses always override client state.
- **No stack-trace leaks:** Centralized error mapper translates HTTP error bodies to safe English messages.
- **No password persistence:** Password signals live strictly inside component form state and are cleared on submit/destroy (`NFR-SEC-01`).
