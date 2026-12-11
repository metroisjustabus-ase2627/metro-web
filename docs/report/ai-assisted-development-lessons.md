# AI-Assisted Development: Evidence and Lessons — Metro Web

> **Purpose:** Evidence for the final report's AI-assisted development, verification, and critical-reflection sections.
> **Evidence:** `.ai/logs/summary.md` and the session records under `.ai/logs/sessions/`.

## 1. Metrics Snapshot

The generated summary currently reports:

| Metric | Reported value |
| --- | ---: |
| Sessions | 4 |
| Prompts | 9 |
| Average prompts per session | 2.3 |
| Files edited by agents (events) | 53 |
| Human reviews recorded | 11 |
| Accepted / modified / rejected | 73% / 27% / 0% |
| Human review/fix time | 100 minutes |
| Defects found in AI output | 7 |
| Input / cached / output tokens | 0 / 0 / 0 |

### Data quality note (reconciled 2026-12-11)

`.ai/logs/summary.md` was regenerated cleanly via `node .ai/logs/tools/report.mjs` on **2026-12-11** (fixing hand-merge drift introduced in `23ea152`), reconciling all four sessions across all four contributors (`Philipnick` 4, `ImaJellyfis` 3, `pepeeemv` 1, `TitanGamer179` 1). Token counts remain `0` because Antigravity/Copilot manual JSONL entries do not include raw token telemetry. Pipeline metrics are archived in `docs/evidence/ci-metrics-metro-web-2026-12-10.md` (39 runs: CI 87%, CD-Dev 100%).

## 2. Documented Issues and Verification

| Issue | Detection and resolution | Evidence / status |
| --- | --- | --- |
| Incorrect cascade-delete behavior in validation work (`FR-VAL-01`) | Human review identified the relationship behavior as wrong; it was corrected and covered with a test. | Session review record marks the output modified and records one defect. Fixed in the recorded work. |
| Component stylesheet exceeded Angular's 8 kB error budget | The first production build failed because `network.page.scss` exceeded the limit by 31 bytes. Styling was reduced rather than raising the configured budget; the subsequent build passed. | Session tool record; later builds passed with non-failing stylesheet budget warnings. |
| Brittle Staff-form test interaction | A synthetic DOM form-input test did not reliably update Angular `ngModel`. The brittle test was removed in favor of API payload contract tests; the final suite passed. | 2026-12-10 session record: 5 test files, 10 tests passed. |
| Dependency audit findings | Earlier `npm audit` reported dev/transitive advisories (`css-what` moderate, `vite` 8.3.0-8.3.2 high). Resolved in `ed614f0` / `9d5bad3` by pinning nested `vite` to `8.3.8` and tightening CI to `npm audit --audit-level=high`. | **Fixed on `main` (`9d5bad3`):** `npm audit` reports **0 vulnerabilities** across all severities. |
| End-to-end confidence gap | Unit, build, format, and type checks passed, but no live browser walkthrough or frontend-to-backend smoke test was recorded. | Session validation records; live integration remains unverified. |

The summary reports **seven defects found** across 11 human reviews (including the Dec 10 Prettier/proxy and VM `.env` upstream fixes logged in `cbd4a9f`). The table above lists the documented web issues tied directly to session records.

## 3. Case Study — Fixing the Build Without Weakening the Budget

The first production build failed because a component stylesheet exceeded the existing 8 kB error budget by 31 bytes. The implementation reduced the illustrative map styling and reran validation instead of increasing the budget. The build then passed. Later Staff UI work also passed the production build, with non-failing stylesheet-budget warnings recorded.

**Lesson:** A passing build is useful evidence, but the original failure should remain visible in the engineering record. Fixing the source preserves the intent of the size constraint; relaxing the threshold would only hide the regression.

## 4. Verification and Critical Reflection

The recorded workflow combines human review with automated checks. The reconciled summary (`2026-12-11`) reports 9 prompts across 4 sessions (2.3 avg, 53 file edits), 11 reviews (73% accepted, 27% modified, 0% rejected), 100 minutes of review/fix time, and 7 defects found. Automated checks on `main` (`9d5bad3`) show passing production builds, Prettier formatting checks, strict TypeScript checking, **0 `npm audit` vulnerabilities** (with CI hardened to `--audit-level=high`), and a 10-test Vitest CI suite (28.54% v8 line coverage), alongside 39 recorded pipeline runs in `docs/evidence/ci-metrics-metro-web-2026-12-10.md` (CI 87%, CD-Dev 100%). These checks do not replace a live browser and backend integration test, which remains outstanding.

> **Critical reflection:** AI assistance accelerated Metro Web UI and Staff-action implementation, API contract scaffolding, deployment configuration updates, and documentation. It also produced work that required human correction: a cascade-delete rule was fixed and tested, a stylesheet-budget failure needed a source-level reduction, a brittle form test was replaced with contract-focused coverage, and nested Vite/dependency audit advisories were remediated in `9d5bad3` (`0` vulnerabilities in `npm audit`). Live browser end-to-end verification remains the main follow-up. This evidence supports a simple conclusion: AI-generated work is a starting point, not proof of correctness; human review, targeted regression tests, build/type/SCA checks, and integration verification remain necessary.
