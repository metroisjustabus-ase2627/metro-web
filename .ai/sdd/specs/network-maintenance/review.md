# Specification Review — `network-maintenance` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/network-maintenance/`
- **Reviewed artifacts:** `requirements.md`, `design.md`, `tasks.md`, `docs/spec/requirements.md` v2, `.ai/steering/*`

## 1. Review Findings and Human Decisions

| Finding | Identified by (AI/Human) | Decision (accept/reject/defer) | Justification |
| --- | :---: | :---: | --- |
| **F1 — Client vs server validation authority (`FR-OPS-03`):** Relying only on Angular form validators would violate `Principles #3` and hide backend field errors if rules evolve. | AI (Gemini 2.5 Pro) | **Accept** — team sign-off 2026-12-03 | Designed explicit FluentValidation `400` field-error binding alongside client UX hints without resetting form values on error. |
| **F2 — Cross-repo blockers `OPS-A1` & `NC-D2`:** Line form requiredness (`DefaultCapacity`) and schedule `ServiceDayType` dropdown options depend on unresolved decisions in `metro-core`. | AI (Gemini 2.5 Pro) | **Accept** — team sign-off 2026-12-03 (`OPS-A1`, `NC-D2` accepted) | Marked `WEB-OPS-T03` and `WEB-OPS-T04` `Blocked` until both decisions are confirmed by the team. |

## 2. Feature-Level Traceability Matrix

| Project source or documented assumption | Requirement ID | Design element | Task ID | Acceptance criterion |
| --- | --- | --- | --- | --- |
| `SRC-01`, `SRC-08`, `OPS-D1` | `FR-OPS-01` | `NetworkAdminApi`, `StaffStopsPage`, `StaffLinesPage` (ordered stop builder + deactivate) | `WEB-OPS-T01`, `WEB-OPS-T02`, `WEB-OPS-T03` | Staff creates 5-stop ordered line and deactivates stops/lines (`WEB-OPS-S1`) |
| `SRC-01`, `SRC-08`, `NC-D2` | `FR-OPS-02` | `StaffSchedulesPage` (`ServiceDayType` + ordered stop times) | `WEB-OPS-T01`, `WEB-OPS-T04` | Staff defines trips per service day type (`WEB-OPS-S2`) |
| `SRC-01` | `FR-OPS-03` | Signal Form validation + backend `400` field-error binding | `WEB-OPS-T01`, `WEB-OPS-T03`, `WEB-OPS-T04` | `<2` stops or non-increasing times highlight field without losing inputs (`WEB-OPS-S2`) |
| `SRC-06`, `A-03`, `OPS-A1` | `FR-OCC-04` | `DefaultCapacity` & optional `CapacityOverride` form fields | `WEB-OPS-T03`, `WEB-OPS-T04` | Positive capacities sent accurately; blank override sends `null` (`WEB-OPS-S1`, `WEB-OPS-S3`) |
| `SRC-08`, `ADR-003` | `NFR-SEC-02` | `roleGuard('Staff')` on `/staff/network/*` | `WEB-OPS-T01`, `WEB-OPS-T04` | Passenger blocked from staff network screens (`WEB-OPS-S4`) |

## 3. Testability Challenge

Target requirement: **`FR-OPS-03`** (invalid line/trip error feedback) — 3 verifiable scenarios without inventing business rules:

1. **Single-stop line blocked:** Submitting a line with only 1 selected stop shows an error on `StopIds` and does not clear form inputs.
2. **Backend `400` StopTimes error rendered:** When `PUT /api/v1/lines/{id}/schedules` returns `400` citing `StopTimes`, the schedule form displays that message next to the trip row.
3. **Valid submission clears errors:** Submitting valid increasing times clears prior error state and shows confirmation.

## 4. Short AI-Use Record

- **Tool/model:** Antigravity (`Gemini 2.5 Pro`).
- **Representative instruction:** *"Create complete frontend SDD artifacts for `network-maintenance` in `metro-web` aligned with Angular 22 Signal Forms, `metro-core` endpoints, and blocking decisions `OPS-A1` and `NC-D2`."*
- **Review findings & human decision status:** Drafted and AI-reviewed; `WEB-OPS-T03` and `WEB-OPS-T04` were blocked until the 2026-12-03 sign-off. **Team sign-off 2026-12-03:** all decisions in `requirements.md` §4 accepted as proposed (`.ai/sdd/decision-log.md`).
