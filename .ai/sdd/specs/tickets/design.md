# Feature Design — `tickets` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/tickets/`
- **Traces to:** `FR-TKT-01..06`, `FR-ACC-03`, `NFR-SEC-02`, `ADR-002`, `ADR-003`

## 1. Architecture, Models, and Component Responsibilities

- **Models (`src/app/tickets/ticket.models.ts`):**
  - `TicketState = 'Active' | 'Exhausted' | 'Expired'`
  - `TicketTypeDto`, `TicketDto` (`id`, `typeNameSnapshot`, `state`, `remainingJourneys: number | null`, `purchasedAtUtc`, `validFromUtc: string | null`, `expiresAtUtc: string | null`).
- **Data Access (`src/app/tickets/tickets.api.ts`):**
  - `listTicketTypes(onSaleOnly)`, `createTicketType()`, `updateTicketType()`, `withdrawTicketType()`, `acquireTicket(ticketTypeId, idempotencyKey)`, `listMyTickets()`, `getTicketById(id)`.
- **Standalone Pages:**
  - `StaffTicketTypesPage` (`/staff/ticket-types`, `roleGuard('Staff')`): table + Signal Form (price, validity duration unit converter -> `ValidityDurationMinutes`, limited vs unlimited toggle, withdraw action).
  - `TicketCatalogPage` (`/tickets/buy`, `roleGuard('Passenger')`): on-sale cards + simulated payment confirmation holding a `pendingIdempotencyKey` signal per checkout attempt (`FR-TKT-04`). The key resets only when the passenger picks a different ticket type or after a terminal `201`/`200`/`409` outcome.
  - `MyTicketsPage` (`/tickets/mine`) & `TicketDetailPage` (`/tickets/:id`): displays wallet cards, copyable ticket ID for the simulated validator, state badges, and `403`/`404` error states.

## 2. Interfaces, Cross-Boundary Interactions, and Sequence

| Boundary | Interaction Type | Protocol / Contract (`CON-ARC-04`) | Failure Case & Handling |
| --- | :---: | --- | --- |
| Browser -> Nginx `/api/` -> `metro-core` (`/api/v1/tickets/acquire`, `/mine`, `/ticket-types*`) | Synchronous | HTTP/JSON (`OpenAPI v1`, Bearer JWT + `Idempotency-Key` header) | Timeout/5xx during acquire -> retain `pendingIdempotencyKey` and show "Retry Purchase" button (`FR-TKT-04`); `409` withdrawn type -> clear notice & reload catalog; `403` -> access denied notice. |

```mermaid
sequenceDiagram
    participant P as Passenger (Browser)
    participant UI as TicketCatalogPage
    participant API as metro-core (/api/v1/tickets/acquire)

    P->>UI: Click "Confirm Simulated Payment"
    UI->>UI: Generate pendingIdempotencyKey = crypto.randomUUID()
    UI->>UI: Disable submit button (inFlight = true)
    UI->>API: POST /api/v1/tickets/acquire [Idempotency-Key: K1]
    alt Network timeout (<= 5s)
        UI-->>P: Show timeout banner + "Retry" (reusing K1)
        P->>UI: Click "Retry"
        UI->>API: POST /api/v1/tickets/acquire [Idempotency-Key: K1]
        API-->>UI: 200 OK (same TicketDto)
        UI-->>P: Clear K1, navigate to /tickets/mine
    else 201 Created
        API-->>UI: 201 Created (new TicketDto)
        UI-->>P: Clear K1, navigate to /tickets/mine
    end
```

## 3. Design Decisions, Alternatives Considered, Assumptions, and Unresolved Questions

| Decision Area | Chosen Design | Alternative Considered | Rationale | Status |
| --- | --- | --- | --- | --- |
| Client idempotency key (`FR-TKT-04`) | Signal `pendingIdempotencyKey` generated once per checkout attempt (`crypto.randomUUID()`) and reused across retries | Regenerate UUID inside click handler on every click | Regenerating UUID on retry defeats server-side idempotency (`FR-TKT-04`) | Confirmed (`ADR-002`) |
| Duration entry UX (`TKT-D4`) | Numeric value + unit selector (`minutes`/`hours`/`days`) -> `ValidityDurationMinutes` | Raw minutes-only input | Easier for staff while matching backend `ValidityDurationMinutes` contract | Proposed — pending team review |
| Unactivated pass expiry (`Q-01`) | Deferred display formatting in `WEB-TKT-T06` | Assume `expiresAtUtc` is always non-null | Avoids runtime formatting bugs if time-based passes activate on first validation | Unresolved (`Q-01`, blocks `WEB-TKT-T06`) |

## 4. Failure Handling, Security, and Consistency Considerations

- **No double-submit UI races:** Submit button disables while `inFlight()` is `true`, backed by `Idempotency-Key` reuse on retries.
- **No client-side state calculation:** `Active`/`Exhausted`/`Expired` badges render `ticket.state` from `metro-core` verbatim (`Principles #2`).
