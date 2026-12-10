# Specification Review — `tickets` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/tickets/`
- **Reviewed artifacts:** `requirements.md`, `design.md`, `tasks.md`, `docs/spec/requirements.md` v2, `ADR-002`

## 1. Review Findings and Human Decisions

| Finding | Identified by (AI/Human) | Decision (accept/reject/defer) | Justification |
| --- | :---: | :---: | --- |
| **F1 — Regenerating `Idempotency-Key` on retry breaks `FR-TKT-04`:** Generating a fresh UUID on every button click would bypass backend idempotency after a network timeout. | AI (Gemini 2.5 Pro) | **Accept** — team sign-off 2026-12-03 | Designed `pendingIdempotencyKey` signal scoped per checkout attempt and reused on explicit retry (`WEB-TKT-S1`). |
| **F2 — `Q-01` null `ExpiresAtUtc` formatting risk:** If time-based passes activate on first validation, rendering `ExpiresAtUtc` without checking `Q-01` would show broken dates in the wallet. | AI (Gemini 2.5 Pro) | **Accept** — team sign-off 2026-12-03 (`Q-01` accepted) | Typed `validFromUtc` and `expiresAtUtc` as `string \| null` and isolated activation-copy display in `WEB-TKT-T06` (`Blocked`). |

## 2. Feature-Level Traceability Matrix

| Project source or documented assumption | Requirement ID | Design element | Task ID | Acceptance criterion |
| --- | --- | --- | --- | --- |
| `SRC-04`, `SRC-08`, `TKT-D4` | `FR-TKT-01`, `FR-TKT-02` | `StaffTicketTypesPage`, `TicketCatalogPage` (`onSale=true`) | `WEB-TKT-T01..04` | Staff manages/withdraws types; passengers see only on-sale types (`WEB-TKT-S2`) |
| `SRC-04`, `D-01` | `FR-TKT-03` | `TicketCatalogPage` simulated checkout + `409` withdrawn handler | `WEB-TKT-T01`, `WEB-TKT-T04` | Simulated purchase issues ticket; withdrawn returns `409` notice (`WEB-TKT-S1`, `WEB-TKT-S2`) |
| `SRC-10`, `ADR-002` | `FR-TKT-04` | `pendingIdempotencyKey` signal + in-flight disable + `Idempotency-Key` header | `WEB-TKT-T01`, `WEB-TKT-T02`, `WEB-TKT-T04` | Timeout retry sends identical `Idempotency-Key` (`WEB-TKT-S1`) |
| `SRC-04`, `SRC-05`, `Q-01` | `FR-TKT-05`, `FR-TKT-06` | `MyTicketsPage`, `TicketDetailPage` (state badges + remaining journeys) | `WEB-TKT-T01`, `WEB-TKT-T05`, `WEB-TKT-T06` | Wallet displays `Active`/`Exhausted`/`Expired` and `Unlimited` cleanly (`WEB-TKT-S3`) |
| `SRC-04`, `SRC-07`, `TKT-D3` | `FR-ACC-03` | `TicketDetailPage` `403 Forbidden` handler | `WEB-TKT-T01`, `WEB-TKT-T05` | Cross-passenger ticket URL shows access denied (`WEB-TKT-S4`) |
| `SRC-08`, `ADR-003` | `NFR-SEC-02` | `roleGuard('Staff')` on `/staff/ticket-types*` | `WEB-TKT-T03` | Passenger blocked from staff ticket-type management |

## 3. Testability Challenge

Target requirement: **`FR-TKT-04`** (retry-safe ticket acquisition in the browser) — 3 verifiable scenarios without inventing business rules:

1. **In-flight double-click disabled:** Clicking "Confirm Purchase" immediately sets `inFlight() === true` so a second click triggers zero extra HTTP calls.
2. **Timeout retry reuses key:** After an HTTP timeout error, clicking "Retry Purchase" dispatches `POST /api/v1/tickets/acquire` with the identical `Idempotency-Key` header value.
3. **New purchase generates fresh key:** After a purchase succeeds (`201`/`200`), starting a new purchase generates a new UUID `Idempotency-Key`.

## 4. Short AI-Use Record

- **Tool/model:** Antigravity (`Gemini 2.5 Pro`).
- **Representative instruction:** *"Create complete frontend SDD artifacts for `tickets` in `metro-web` aligned with `metro-core` idempotency, `ValidityDurationMinutes`, deterministic HTTP codes (`201`/`200`/`409`/`403`), and `Q-01` blocker."*
- **Review findings & human decision status:** Drafted and AI-reviewed; `TKT-D3`, `TKT-D4`, and `Q-01` await human team confirmation. **Team sign-off 2026-12-03:** all decisions in `requirements.md` §4 accepted as proposed (`.ai/sdd/decision-log.md`).
