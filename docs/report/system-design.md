# System Design — Metro Web

> **Scope:** Angular frontend and its runtime/deployment boundary with Metro Core and Metro Notifications. Backend internals are documented in the Metro Core system design.
> **Traces to:** `.ai/sdd/specs/frontend-preview/design.md`, `.ai/steering/tech-stack.md`, `ADR-003`, and `ADR-004`.

## 1. Architectural Overview

Metro Web is an Angular single-page application (SPA). It renders passenger and staff workflows, holds short-lived client session state, and sends HTTP requests to Metro Core or Metro Notifications. It does not access either service's database directly.

```text
Browser
  └── Angular SPA
       ├── MetroApi + typed API models
       ├── Auth session, interceptor, and route guards
       └── relative /api/... requests
            └── Development: Angular proxy
                 ├── Core API          localhost:8080
                 └── Notifications     localhost:8081

Production / VM:
Browser → Nginx web container :80
            ├── /api/v1/subscriptions, /notifications,
            │   /staff/history/notifications → Notifications upstream
            └── other /api/ routes            → Core API upstream
```

The client uses relative API URLs so the same Angular bundle works behind the development proxy and the production Nginx reverse proxy.

## 2. Frontend Components and Responsibilities

- **Route and screen layer:** The dashboard, network, tickets, updates, staff, history, login, and registration pages present user workflows. Passenger and Staff routes have client-side guards.
- **API boundary:** `MetroApi` centralizes typed `HttpClient` calls and unwraps Core API envelopes. `metro-api.models.ts` defines the frontend view and command contracts.
- **Authentication boundary:** Sign-in and registration call Core endpoints. The access/refresh tokens and user profile are held in Angular in-memory state. The HTTP interceptor attaches the bearer token and clears the local session on an authenticated `401`.
- **Authorization:** Route guards provide navigation behavior, not a security boundary. Metro Core remains responsible for authorization and command validation.
- **Error handling:** API failures are converted to concise UI messages; the frontend does not render raw response objects or stack traces.

Tokens are not written to browser storage. A full page reload clears the local session and requires the user to sign in again; refresh/session restoration on reload is not implemented.

## 3. API Flows

### 3.1 Metro Core

The frontend uses Metro Core for login and profile retrieval, public lines and trips, active disruptions, ticket types and passenger tickets, ticket acquisition, staff operations, and validation/history queries.

Staff command forms use typed API operations to create stops and ordered lines, upsert schedules, create and close disruptions, create ticket types, and submit simulated ticket validations. Frontend checks improve form usability; Core remains authoritative for business rules.

### 3.2 Metro Notifications

Subscription, notification, and notification-history endpoints are served by the separate Notifications service. The development proxy routes these endpoints to local port `8081`. The Docker/Nginx deployment uses the `NOTIFICATIONS_UPSTREAM` environment variable, defaulting to host port `8090` in the Dev and Prod compose files.

## 4. Runtime and Deployment Design

- **Development:** `ng serve` exposes the app on port `4200`; `proxy.conf.json` forwards Core traffic to `localhost:8080` and Notifications traffic to `localhost:8081`.
- **Container build:** The multi-stage Dockerfile builds the Angular production bundle with Node.js, then packages the static files in an Nginx image.
- **Runtime proxy:** Nginx serves the SPA, forwards `/api/` requests to `API_UPSTREAM`, and directs selected Notifications paths to `NOTIFICATIONS_UPSTREAM`. Both upstreams are runtime configuration, so the built image can be promoted without rebuilding.
- **Production port:** `docker-compose.prod.yml` maps host port `80` to container port `80` by default. Deployment environment overrides may replace that default.
- **Health and caching:** `/health` serves immutable build metadata including the commit version. Hashed static assets receive long-lived immutable caching; SPA routes fall back to `index.html`.
- **Timeouts:** API proxy locations use bounded five-second read timeouts.

CI builds, tests, and checks the frontend, then packages an immutable image tagged with the commit SHA. Development deployment uses that image and verifies its health/version. Production promotion is manual and approval-gated, reusing the Dev-validated image with rollback behavior on failed health checks.

## 5. Design Constraints and Known Limitations

- The decorative network map is illustrative; it is not geographic or live map data.
- Staff capacity editing and password recovery are not wired to API actions.
- Access tokens are memory-only; there is no reload-based session restoration.
- UI guards do not replace backend authorization.
- Compose defaults are not proof that a particular VM's environment overrides or host-port routing are correct; deployment-specific values require runtime verification.
- Unit/build/type checks have passed, but a live browser walkthrough against seeded Core and Notifications services remains unverified.

## 6. Key Trade-Offs

| Decision | Benefit | Cost / limitation |
| --- | --- | --- |
| Relative API URLs with proxy/reverse-proxy routing | Same frontend bundle works across local, Dev, and Prod environments; avoids hard-coded browser API hosts. | Proxy route and environment configuration must match the deployed backend topology. |
| In-memory token storage | Avoids persisting bearer tokens in browser storage. | Reload clears the session; user must sign in again. |
| Immutable commit-SHA image promotion | CI, Dev, and Prod can use the same tested artifact; release identity is visible from `/health`. | Deployment must promote the exact image tag and correctly configure external upstreams. |
| Backend-authoritative validation | Keeps business invariants centralized across clients. | Frontend validation is intentionally limited and may allow requests that Core later rejects. |
