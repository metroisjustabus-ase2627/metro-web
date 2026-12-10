# Specification Review — `history-reporting` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/history-reporting/`
- **Reviewed artifacts:** `requirements.md`, `design.md`, `tasks.md`, `docs/spec/requirements.md` v2

## 1. Review Findings and Human Decisions

| Finding | Identified by (AI/Human) | Decision (accept/reject/defer) | Justification |
| --- | :---: | :---: | --- |
| **F1 — Coupling core history tabs to notification service uptime:** Fetching sent notifications together with validation/disruption/ticket reports on page load would break core history if `Metro.Notifications` is down. | AI (Gemini 2.5 Pro) | **Accept** — team sign-off 2026-12-03 | Designed lazy per-tab queries with isolated degraded-mode handling on `NotificationHistoryTab` (`HIS-D2`, `NFR-AV-02`). |
| **F2 — Cross-repo dependency on `Q-02` for notification history:** Endpoint host and Nginx proxy route depend on team decision `Q-02`. | AI (Gemini 2.5 Pro) | **Accept** — team sign-off 2026-12-03 (`Q-02` accepted) | Isolated into `WEB-HIS-T05` (`Blocked` on `Q-02`), mirroring `metro-core` `HIS-T05`. |

## 2. Feature-Level Traceability Matrix

| Project source or documented assumption | Requirement ID | Design element | Task ID | Acceptance criterion |
| --- | --- | --- | --- | --- |
| `SRC-05`, `HIS-D3` | `FR-HIS-01` | `ValidationReportTab`, `HistoryApi.getValidationReport`, date-range validator | `WEB-HIS-T01..04` | Period/line/trip/type filters render exact accepted/rejected counts; `From > To` blocked (`WEB-HIS-S1`, `WEB-HIS-S2`) |
| `SRC-09`, `HIS-D2`, `Q-02` | `FR-HIS-02` | `DisruptionHistoryTab`, `TicketHistoryTab`, `NotificationHistoryTab` | `WEB-HIS-T01..05` | Closed disruptions, tickets, and notifications queryable by period with tab isolation (`WEB-HIS-S3`) |
| `SRC-09` | `FR-HIS-03` | Date-keyed queries avoiding client overwrite of past schedules | `WEB-HIS-T03`, `WEB-HIS-T04` | Past-date queries render historical schedules accurately |
| `SRC-09`, `SRC-15` | `NFR-DATA-01` | Post-redeploy E2E verification against persistent volumes | `WEB-HIS-T04` | Reloading `/staff/history` after container restart matches prior data |
| `SRC-08`, `ADR-003` | `NFR-SEC-02` | `roleGuard('Staff')` on `/staff/history*` | `WEB-HIS-T01`, `WEB-HIS-T02`, `WEB-HIS-T05` | Passenger blocked from `/staff/history*` (`WEB-HIS-S2`) |

## 3. Testability Challenge

Target requirement: **`FR-HIS-01`** (staff validation activity report) — 3 verifiable scenarios without inventing business rules:

1. **Query parameter mapping:** Selecting `from = 2026-11-01`, `to = 2026-11-30`, and `lineId = L1` issues `GET /api/v1/staff/history/validations?from=2026-11-01&to=2026-11-30&lineId=L1`.
2. **Inverted date guard:** Entering `from = 2026-11-30` and `to = 2026-11-01` displays an inline validation message and prevents submission.
3. **Rejection breakdown rendering:** Rendering `{acceptedCount: 4, rejectedCount: 2, rejectedByReason: {expired: 1, trip_cancelled: 1}}` displays `4`, `2`, and both reason counts accurately.

## 4. Short AI-Use Record

- **Tool/model:** Antigravity (`Gemini 2.5 Pro`).
- **Representative instruction:** *"Create complete frontend SDD artifacts for `history-reporting` in `metro-web`, aligned with `metro-core` `HIS-D2`/`HIS-D3`, lazy per-tab fault isolation, and `WEB-HIS-T05` blocked on `Q-02`."*
- **Review findings & human decision status:** Drafted and AI-reviewed; `HIS-D2`, `HIS-D3`, and `Q-02` await team confirmation. **Team sign-off 2026-12-03:** all decisions in `requirements.md` §4 accepted as proposed (`.ai/sdd/decision-log.md`).
