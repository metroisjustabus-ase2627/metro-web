# Design — Metro Web / Metro Core integration

- **Status:** Current implementation, including its limitations.
- **Traces to:** `WEB-API-01`–`WEB-API-07`, `.ai/steering/tech-stack.md`, `.ai/steering/conventions.md`, `ADR-003`, and `ADR-004`.

## 1. Transport and API contracts

- `MetroApi` in `src/app/core/metro-api.service.ts` uses relative `/api/v1/...` URLs and unwraps Core `ApiResult<T>` envelopes.
- `proxy.conf.json` routes Core endpoints to `localhost:8080` and subscriptions/notifications to the separate `localhost:8081` notifications host during `ng serve`.
- Nginx routes `/api/v1/subscriptions`, `/api/v1/notifications`, and `/api/v1/staff/history/notifications` to `${NOTIFICATIONS_UPSTREAM}`; other `/api/` paths go to `${API_UPSTREAM}`.
- Dev and production compose files configure both upstreams at runtime; their notifications host default is port `8090`, while the local `ng serve` proxy uses port `8081`.
- The production web container binds host port `80` by default. Notification and Core Nginx locations use a five-second `proxy_read_timeout`.
- `apiErrorMessage` converts connection, authentication, authorization, conflict, rate-limit, and server failures to concise UI messages.

## 2. Authentication and authorization

- `AuthSession` stores the access/refresh token pair and current user in Angular Signals in memory. It does not write tokens to web storage.
- Sign-in calls `POST /api/v1/login`, then `GET /api/v1/users/me`; registration calls `POST /api/v1/users`, then signs in.
- The functional HTTP interceptor attaches `Authorization: Bearer ...` and clears the client session on an authenticated `401`.
- `passengerGuard` and `staffGuard` protect account and staff routes for user experience. Metro Core remains the authorization authority.
- Logout calls `POST /api/v1/login/logout` and clears client state after the request completes or fails. Session restoration/refresh on reload is not implemented.

## 3. Connected screens

- Dashboard and network pages load public lines, trips for the selected date, expected stop times, occupancy levels, and active disruptions.
- Tickets page loads saleable ticket types and the current passenger's tickets. Purchases send an `Idempotency-Key` and refresh the wallet after success.
- Updates page loads in-app notifications and subscriptions, marks notifications read, and creates/updates/removes subscriptions.
- Staff page loads lines, schedules, ticket types, active disruptions, and occupancy. History page loads validation totals and paginated disruption history.
- Staff page can create stops, create ordered lines, upsert schedules, register/close disruptions, create ticket types, and submit simulated ticket validations. Each command uses the typed `MetroApi` facade and displays success or backend error feedback.
- Capacity editing is not implemented. Staff inputs are presentation-level validation only; Core remains authoritative for command validation.

## 4. Data and security boundary

Live values come from the backend API. Decorative map artwork is still illustrative. The access token is kept in application memory and is lost on full reload; route guards are not a substitute for backend authorization. API messages are surfaced without rendering raw response objects or stack traces.

## 5. Runtime prerequisites

For local development, start Metro Core and the notifications service (including their dependencies) on ports 8080 and 8081, then run `npm start` in `metro-web`. For container deployment, provide reachable `API_UPSTREAM` and `NOTIFICATIONS_UPSTREAM` values. No API credentials or service secrets belong in frontend source.
