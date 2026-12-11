# Implementation and Validation Tasks — `tickets` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/tickets/`
- **Traces to:** `FR-TKT-01..06`, `FR-ACC-03`, `NFR-SEC-02`, `ADR-002`

## Current integration status — 2026-12-10

| Current path | Evidence | State / remaining work |
| --- | --- | --- |
| `WEB-API-T04`, `WEB-API-T08` | `src/app/pages/tickets.page.ts`, `src/app/pages/staff.page.ts`, `src/app/core/metro-api.service.ts` | Passenger catalog, wallet, and idempotent acquisition are wired; Staff can create ticket types. Editing/withdrawing types and live checkout/ownership scenarios remain unverified. |
| Verification | `src/app/core/metro-api.service.spec.ts`, `src/app/pages/staff.page.spec.ts` | Shared suite passes; current specs cover selected API payloads and Staff form rendering, not the full ticket acceptance plan. |

The detailed tasks below describe the original module-specific acceptance plan. Their `Pending` values refer to those exact scenario tests and components, not absence of the shared-app integration above.

| Task ID | Description | Requirement(s) / Scenario(s) | Area / Files | Depends On | Verifiable Completion Condition | Status |
| --- | --- | --- | --- | --- | --- | :---: |
| `WEB-TKT-T01` | Write failing Vitest tests for `Idempotency-Key` reuse on timeout retry (`WEB-TKT-S1`), `409` withdrawn catalog error (`WEB-TKT-S2`), wallet badges (`WEB-TKT-S3`), and `403` ownership (`WEB-TKT-S4`) before UI code (TDD Red baseline) | `FR-TKT-01..06`, `FR-ACC-03`, `WEB-TKT-S1..S4` | `src/app/tickets/*.spec.ts`, `src/app/ops/tickets/*.spec.ts` | Team sign-off on specification | Tests fail against missing `tickets` modules; baseline recorded in `validation.md` | Pending |
| `WEB-TKT-T02` | Implement `ticket.models.ts` and `TicketsApi` service (including `Idempotency-Key` header forwarding) | `FR-TKT-01..05`, `CON-ARC-04` | `src/app/tickets/` | `WEB-TKT-T01`, `WEB-ACC-T04` | `TicketsApi` unit tests pass against `HttpTestingController` | Pending |
| `WEB-TKT-T03` | Implement `StaffTicketTypesPage` (`/staff/ticket-types`, `roleGuard('Staff')`) with Signal Form and withdraw action (`TKT-D4`) | `FR-TKT-01`, `NFR-SEC-02`, `WEB-TKT-S2` | `src/app/ops/tickets/` | `WEB-TKT-T02` | Vitest tests verify create/edit/withdraw payloads and `Staff` guard | Pending |
| `WEB-TKT-T04` | Implement `TicketCatalogPage` (`/tickets/buy`) with simulated payment confirmation, in-flight lock, and retry-safe `pendingIdempotencyKey` (`WEB-TKT-S1`, `WEB-TKT-S2`) | `FR-TKT-02..04`, `WEB-TKT-S1`, `WEB-TKT-S2` | `src/app/tickets/ticket-catalog.page.ts` | `WEB-TKT-T02` | Vitest tests prove exact same `Idempotency-Key` is sent on timeout retry and `409` renders cleanly | Pending |
| `WEB-TKT-T05` | Implement `MyTicketsPage` (`/tickets/mine`) and `TicketDetailPage` (`/tickets/:id`) with state badges, copyable ticket ID, and `403` ownership handling (`WEB-TKT-S3`, `WEB-TKT-S4`) | `FR-TKT-05`, `FR-TKT-06`, `FR-ACC-03`, `WEB-TKT-S3`, `WEB-TKT-S4` | `src/app/tickets/`, `src/app/app.routes.ts` | `WEB-TKT-T04` | Vitest tests pass `WEB-TKT-S3`, `WEB-TKT-S4`; `ng build` succeeds | Pending |
| `WEB-TKT-T06` | (Unblocked 2026-12-03: `Q-01` accepted.) Implement wallet validity-window copy for unactivated vs activated passes (`ValidFromUtc`/`ExpiresAtUtc`) per confirmed `Q-01` rule | `FR-TKT-05`, `FR-TKT-06` | `src/app/tickets/my-tickets.page.ts` | `WEB-TKT-T05`, team decision on `Q-01` | Unit test verifies exact display when `ExpiresAtUtc` is null or populated | Pending |
