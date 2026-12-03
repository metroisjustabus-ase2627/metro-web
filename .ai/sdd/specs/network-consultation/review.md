# Specification Review — `network-consultation` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/network-consultation/`
- **Reviewed artifacts:** `requirements.md`, `design.md`, `tasks.md`, `docs/spec/requirements.md` v2, `.ai/steering/*`

## 1. Review Findings and Human Decisions

| Finding | Identified by (AI/Human) | Decision (accept/reject/defer) | Justification |
| --- | :---: | :---: | --- |
| **F1 — Risk of duplicating schedule/day-type logic in Angular:** Frontend developers might be tempted to filter weekday/Sunday trips locally instead of delegating to `metro-core`. | AI (Gemini 2.5 Pro) | **Accept** — team sign-off 2026-12-03 | Explicitly constrained `NetworkApi` to display server-computed timetables verbatim (`Principles #1`, `#2`). |
| **F2 — Cross-repo dependency on `NC-D1`, `NC-D2`, `NC-Q1`, `NC-Q2`:** Trip URL format, by-stop screen scope, and date-picker bounds depend on unresolved decisions shared with `metro-core`. | AI (Gemini 2.5 Pro) | **Accept** — team sign-off 2026-12-03 (`NC-D1`, `NC-D2`, `NC-Q1`, `NC-Q2` accepted) | Marked `WEB-NET-T03` `Blocked` until the team confirms all four decisions across both repositories. |

## 2. Feature-Level Traceability Matrix

| Project source or documented assumption | Requirement ID | Design element | Task ID | Acceptance criterion |
| --- | --- | --- | --- | --- |
| `SRC-01`, `SRC-02`, `D-04` | `FR-NET-01` | `NetworkApi.listLines`, `NetworkLinesPage` (anonymous route) | `WEB-NET-T01`, `WEB-NET-T02`, `WEB-NET-T03` | Active lines and ordered stops render without login (`WEB-NET-S1`) |
| `SRC-01`, `SRC-02`, `NC-Q1`, `NC-Q2` | `FR-NET-02` | `LineSchedulePage`, `StopSchedulePage`, date signal + `httpResource` | `WEB-NET-T01..03` | Line and stop timetables update on date change in chronological order (`WEB-NET-S2`) |
| `SRC-02`, `NC-D1` | `FR-NET-03` | `TripDetailPage` (`/network/trips/:tripTemplateId/:date`) | `WEB-NET-T01..03` | Trip detail shows ordered stops/times and handles `404` gracefully (`WEB-NET-S3`) |
| `SRC-10` | `NFR-AV-01` | Complete isolation from `NotificationsApi` on `/network*` | `WEB-NET-T04` | Public consultation works with notifications container stopped (`WEB-NET-S4`) |

## 3. Testability Challenge

Target requirement: **`FR-NET-02`** (selecting line/stop and date) — 3 verifiable scenarios without inventing business rules:

1. **Date selection re-queries API:** Changing the date input from `2026-11-30` to `2026-11-29` triggers `GET /api/v1/lines/{L1}/trips?date=2026-11-29` and updates the rendered list.
2. **Empty schedule state:** When `metro-core` returns `[]` for a valid date, the UI renders a clear empty-state message rather than a blank screen.
3. **Unknown line error state:** When `metro-core` returns `404 Not Found`, the page displays a readable not-found notice and navigation back to `/network`.

## 4. Short AI-Use Record

- **Tool/model:** Antigravity (`Gemini 2.5 Pro`).
- **Representative instruction:** *"Create complete frontend SDD artifacts (`.status`, `requirements.md`, `design.md`, `tasks.md`, `review.md`, `validation.md`) for `network-consultation` in `metro-web`, aligned with Angular 22 Signals-first steering and `metro-core` contracts."*
- **Review findings & human decision status:** Drafted and AI-reviewed; `WEB-NET-T03` was blocked until the 2026-12-03 sign-off pending human team sign-off on `NC-D1`, `NC-D2`, `NC-Q1`, and `NC-Q2`. **Team sign-off 2026-12-03:** all decisions in `requirements.md` §4 accepted as proposed (`.ai/sdd/decision-log.md`).
