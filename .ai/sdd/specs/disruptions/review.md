# Specification Review — `disruptions` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/disruptions/`
- **Reviewed artifacts:** `requirements.md`, `design.md`, `tasks.md`, `docs/spec/requirements.md` v2, `.ai/steering/*`

## 1. Review Findings and Human Decisions

| Finding | Identified by (AI/Human) | Decision (accept/reject/defer) | Justification |
| --- | :---: | :---: | --- |
| **F1 — Client-side time-shift computation risk:** Recomputing delayed times in Angular could drift from `metro-core` precedence (`DIS-D2`) and violate `Principles #2`. | AI (Gemini 2.5 Pro) | **Accept** — team sign-off 2026-12-03 | `TripDisruptionBadge` renders pre-computed times and flags returned by `metro-core` verbatim. |
| **F2 — Timezone serialization (`A-04`) & multi-stop `Diversion` (`DIS-D1`):** HTML `datetime-local` inputs emit timezone-less strings, and a single stop picker cannot represent multiple skipped stops. | AI (Gemini 2.5 Pro) | **Accept** — team sign-off 2026-12-03 | Explicitly convert `Europe/Lisbon` local inputs to ISO-8601 UTC (`StartsAtUtc`/`EndsAtUtc`) and use multi-stop `affectedStopIds[]`. |
| **F3 — Unresolved `Q-03` / `Q-04` notification rules:** Staff notification preview hints cannot be finalized until `Q-03` and `Q-04` are resolved. | AI (Gemini 2.5 Pro) | **Accept** — team sign-off 2026-12-03 (`Q-03`, `Q-04` accepted) | Isolated UI notification preview into `WEB-DIS-T05` (`Blocked`). |

## 2. Feature-Level Traceability Matrix

| Project source or documented assumption | Requirement ID | Design element | Task ID | Acceptance criterion |
| --- | --- | --- | --- | --- |
| `SRC-03`, `SRC-08`, `A-04`, `DIS-D1` | `FR-DIS-01` | `DisruptionFormPage` (4 types, 4 scopes, UTC conversion, multi-stop) | `WEB-DIS-T01`, `WEB-DIS-T03`, `WEB-DIS-T04` | All 4 scopes submit valid payloads (`WEB-DIS-S1`) |
| `SRC-03`, `SRC-09` | `FR-DIS-02` | `StaffDisruptionsPage` edit & close + `409` handler | `WEB-DIS-T01`, `WEB-DIS-T03`, `WEB-DIS-T04` | Closed disruption removed from active list; `409` handled cleanly (`WEB-DIS-S3`) |
| `SRC-03` | `FR-DIS-03` | Conditional required `DelayMinutes > 0` field | `WEB-DIS-T01`, `WEB-DIS-T03` | Shown/required iff `Type === 'Delay'` (`WEB-DIS-S1`) |
| `SRC-02`, `SRC-03`, `DIS-D1` | `FR-NET-04` | `ActiveDisruptionsBanner`, `TripDisruptionBadge` on consultation screens | `WEB-DIS-T01`, `WEB-DIS-T02`, `WEB-DIS-T04` | Cancelled, delayed (`+N min`), and skipped stops visibly marked (`WEB-DIS-S2`) |
| `SRC-08`, `SRC-12`, `Q-03`, `Q-04` | `FR-OPS-04` | Non-blocking save confirmation + threshold notice | `WEB-DIS-T03`, `WEB-DIS-T05` | Staff save succeeds immediately without blocking on async delivery (`WEB-DIS-S3`) |
| `SRC-08`, `ADR-003`, `D-04` | `NFR-SEC-02` | `roleGuard('Staff')` on `/staff/disruptions*`; anonymous active banner | `WEB-DIS-T01`, `WEB-DIS-T03` | Passenger blocked from staff disruptions; visitors see active feed (`WEB-DIS-S4`) |

## 3. Testability Challenge

Target requirement: **`FR-DIS-03` / `FR-NET-04`** (delay form validation and consultation badge) — 3 verifiable scenarios without inventing business rules:

1. **DelayMinutes required only for Delay:** Submitting `Type = 'Delay'` with empty or `0` `DelayMinutes` is blocked with a validation message; switching to `'Cancellation'` clears and omits `DelayMinutes`.
2. **Delayed trip badge rendering:** Given a trip DTO with `DelayMinutes = 10` and adjusted stop times, `TripDetailPage` displays `+10 min` and the adjusted times.
3. **Skipped stop badge rendering:** Given a stop entry with `IsSkipped = true`, `TripDetailPage` displays a `Skipped` label accessible to screen readers.

## 4. Short AI-Use Record

- **Tool/model:** Antigravity (`Gemini 2.5 Pro`).
- **Representative instruction:** *"Create complete frontend SDD artifacts for `disruptions` in `metro-web` aligned with `metro-core` multi-stop `Diversion`, UTC/`Europe/Lisbon` serialization, consultation overlay badges, and `Q-03`/`Q-04` blocker."*
- **Review findings & human decision status:** Drafted and AI-reviewed; `DIS-D1`, `Q-03`, and `Q-04` await team sign-off. **Team sign-off 2026-12-03:** all decisions in `requirements.md` §4 accepted as proposed (`.ai/sdd/decision-log.md`).
