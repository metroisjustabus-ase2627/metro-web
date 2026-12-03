# Specification Review — `ticket-validation-occupancy` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/ticket-validation-occupancy/`
- **Reviewed artifacts:** `requirements.md`, `design.md`, `tasks.md`, `docs/spec/requirements.md` v2, `ADR-002`

## 1. Review Findings and Human Decisions

| Finding | Identified by (AI/Human) | Decision (accept/reject/defer) | Justification |
| --- | :---: | :---: | --- |
| **F1 — Risk of exposing raw occupancy integers to passengers (`FR-OCC-03`):** Calculating `Low`/`Medium`/`High`/`Full` in the browser would require sending raw occupancy integers to public endpoints. | AI (Gemini 2.5 Pro) | **Accept** — team sign-off 2026-12-03 | `OccupancyLevelBadge` consumes only the server-computed `OccupancyLevel` enum (`D-05`, `Principles #2`). |
| **F2 — Handling all 5 rejection codes + duplicate idempotency (`FR-VAL-03`, `FR-VAL-04`):** Validator UX needs distinct visual feedback for `duplicate: true` vs fresh acceptance vs each of the 5 rejection codes. | AI (Gemini 2.5 Pro) | **Accept** — team sign-off 2026-12-03 | Typed strict `RejectionReasonCode` union with exhaustive English mapping and explicit duplicate notice (`WEB-VAL-S1`). |
| **F3 — Unresolved `Q-01`, `VAL-D1`, `VAL-D2`:** Validator route protection (`VAL-D2`) and first-use activation display (`Q-01`) need team sign-off. | AI (Gemini 2.5 Pro) | **Accept** — team sign-off 2026-12-03 (`Q-01`, `VAL-D1`, `VAL-D2` accepted) | Marked `WEB-VAL-T05` `Blocked` on `Q-01` and flagged `VAL-D1`/`VAL-D2` confirmation before `WEB-VAL-T03`. |

## 2. Feature-Level Traceability Matrix

| Project source or documented assumption | Requirement ID | Design element | Task ID | Acceptance criterion |
| --- | --- | --- | --- | --- |
| `SRC-05`, `D-02`, `Q-01` | `FR-VAL-01`, `FR-VAL-02` | `SimulatedValidatorPage`, `ValidationsApi.validateTicket` | `WEB-VAL-T01`, `WEB-VAL-T03`, `WEB-VAL-T04`, `WEB-VAL-T05` | Accepted validation shows success and remaining journeys (`WEB-VAL-S1`) |
| `SRC-05` | `FR-VAL-03` | Exhaustive `RejectionReasonCode` mapper & alert card | `WEB-VAL-T01`, `WEB-VAL-T03` | All 5 reason codes show exact code and English explanation (`WEB-VAL-S1`) |
| `SRC-10`, `D-03`, `ADR-002` | `FR-VAL-04` | Duplicate validation result banner (`duplicate: true`) | `WEB-VAL-T01`, `WEB-VAL-T03`, `WEB-VAL-T04` | Repeat validation informs user no extra journey consumed (`WEB-VAL-S1`) |
| `SRC-06`, `VAL-D1` | `FR-OCC-01`, `FR-OCC-02` | `StaffOccupancyPage` (exact capacity, occupancy, available) | `WEB-VAL-T01`, `WEB-VAL-T03`, `WEB-VAL-T04` | Staff sees exact non-negative capacity numbers updated after validation (`WEB-VAL-S2`) |
| `SRC-06`, `D-05` | `FR-OCC-03` | `OccupancyLevelBadge` inside `network-consultation` | `WEB-VAL-T01`, `WEB-VAL-T02` | Passengers see only `Low`/`Medium`/`High`/`Full` (`WEB-VAL-S2`) |
| `SRC-08`, `ADR-003`, `VAL-D2` | `NFR-SEC-02` | `roleGuard('Staff')` on `/staff/validator` & `/staff/occupancy` | `WEB-VAL-T01`, `WEB-VAL-T03` | Passenger blocked from staff validator and occupancy screens (`WEB-VAL-S3`) |

## 3. Testability Challenge

Target requirement: **`FR-VAL-03` / `FR-OCC-03`** (rejection reason rendering and passenger occupancy masking) — 3 verifiable scenarios without inventing business rules:

1. **All 5 rejection codes mapped:** Passing each of `unknown_ticket`, `expired`, `exhausted`, `not_yet_valid`, `trip_cancelled` renders a distinct English explanation and the exact code.
2. **Duplicate validation distinguished:** Passing `{accepted: true, duplicate: true}` renders the already-validated notice without displaying an error state.
3. **Passenger occupancy badge hides integers:** Rendering `OccupancyLevelBadge` with `'High'` outputs `"High"` and contains no numeric count.

## 4. Short AI-Use Record

- **Tool/model:** Antigravity (`Gemini 2.5 Pro`).
- **Representative instruction:** *"Create complete frontend SDD artifacts for `ticket-validation-occupancy` in `metro-web` aligned with `metro-core` 5 rejection codes, `OccupancyLevelBadge` masking, `VAL-D1`/`VAL-D2`, and `Q-01` blocker."*
- **Review findings & human decision status:** Drafted and AI-reviewed; `VAL-D1`, `VAL-D2`, and `Q-01` await human team confirmation. **Team sign-off 2026-12-03:** all decisions in `requirements.md` §4 accepted as proposed (`.ai/sdd/decision-log.md`).
