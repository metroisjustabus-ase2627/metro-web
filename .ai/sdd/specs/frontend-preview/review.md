# Specification Review — `frontend-preview` (`metro-web`)

## 1. Findings and decisions

| Finding | Identified by | Decision | Justification |
| --- | --- | --- | --- |
| **F1 — Preview data could be mistaken for live transit data.** | AI review of current UI | Accept; document as illustrative | Sample values are embedded in page components. The preview scope must not imply a live API connection. |
| **F2 — Passenger/Staff switch could be mistaken for authentication or access control.** | AI review of current UI | Accept; retain explicit preview boundary | `App` toggles a local signal. No session or server authorization exists. |
| **F3 — Buttons resemble real purchases and operations.** | AI review of current UI | Accept; record no-op/preview semantics | Current handlers show notices and do not save or issue domain records. |
| **F4 — PL6 `accounts-access` requirements describe future API-backed behavior, not this UI preview.** | User direction and AI review | Keep separate; do not implement those scenarios | The user explicitly requested documentation of the frontend already completed and excluded implementation of PL6/PL7 scenarios. |
| **F5 — This document set cannot establish runtime or accessibility quality.** | AI review | Defer verification | No tests, build, browser session, or accessibility audit were run for this documentation-only task. |

## 2. Traceability

| Project source / decision | Preview requirement | Design element | Task | Acceptance evidence |
| --- | --- | --- | --- | --- |
| `SRC-01`–`SRC-03` | `WEB-PRE-01`, `WEB-PRE-02` | Dashboard/network sample screens | `WEB-PRE-T02` | Source inspection shows overview, filter, line selection, and sample details; not a live-data claim |
| `SRC-04` | `WEB-PRE-03` | Ticket preview and notice handler | `WEB-PRE-T03` | Source inspection shows illustrative tickets and preview-only purchase handling |
| `SRC-07` | `WEB-PRE-04`, `WEB-PRE-06` | Updates controls and shared auth form | `WEB-PRE-T03`, `WEB-PRE-T05` | Source inspection shows local update state and no auth request |
| `SRC-08`, `SRC-09`, `ADR-003` | `WEB-PRE-05`, `WEB-PRE-07` | Staff/history preview pages and local role navigation | `WEB-PRE-T01`, `WEB-PRE-T04` | Source inspection shows preview navigation and operational screens; no authorization claim |
| User decision `D-UI-01` | `WEB-PRE-01`–`WEB-PRE-08` | In-memory sample UI | `WEB-PRE-T01`–`T06` | The README and page handlers state that backend actions are not connected |

## 3. Testability challenge

These are proposed characterization checks for the existing prototype, not newly implemented PL6 or PL7 scenarios:

1. On `/network`, entering a line identifier filters the sample list; selecting a result updates the stop-detail panel.
2. On `/updates`, marking an item read changes its presentation; removing a subscription removes it from the in-memory list and shows the preview notice.
3. On `/login`, incomplete required fields prevent submission; completing them displays the preview-only notice and sends no HTTP request.

## 4. AI-use and human-decision record

- **AI contribution:** Inspected the existing Angular screens, routing, component state, package scripts, steering, and PL6 artifacts; drafted this retrospective artifact set.
- **Human decision:** Document the existing frontend only. Do not implement the PL6 authentication scenario or a PL7 scenario, and preserve the disconnected-backend boundary.
- **Implementation changes:** None. No application source or tests were changed.
