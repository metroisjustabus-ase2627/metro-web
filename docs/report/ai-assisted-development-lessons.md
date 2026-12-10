# AI-Assisted Development: Evidence and Lessons — Metro Web

> **Purpose:** Evidence for the final report's AI-assisted development, verification, and critical-reflection sections.
> **Evidence:** `.ai/logs/summary.md` and the session records under `.ai/logs/sessions/`.

## 1. Metrics Snapshot

The generated summary currently reports:

| Metric | Reported value |
| --- | ---: |
| Sessions | 2 |
| Prompts | 2 |
| Average prompts per session | 1.0 |
| Files edited by agents (events) | 29 |
| Human reviews recorded | 7 |
| Accepted / modified / rejected | 57% / 43% / 0% |
| Human review/fix time | 50 minutes |
| Defects found in AI output | 5 |
| Input / cached / output tokens | 0 / 0 / 0 |

### Data quality limitation

The snapshot was generated on **2026-12-09**. Its overview repeats the Sessions and Prompts rows, and its member, phase, requirement, and day breakdowns do not reconcile with the overview totals. Session records also contain work dated **2026-12-10** that is later than the snapshot. Treat the values above as the snapshot's reported figures, not a reconciled project-wide total. Regenerate `.ai/logs/summary.md` with `node .ai/logs/tools/report.mjs` before using its aggregates as final metrics.

## 2. Documented Issues and Verification

| Issue | Detection and resolution | Evidence / status |
| --- | --- | --- |
| Incorrect cascade-delete behavior in validation work (`FR-VAL-01`) | Human review identified the relationship behavior as wrong; it was corrected and covered with a test. | Session review record marks the output modified and records one defect. Fixed in the recorded work. |
| Component stylesheet exceeded Angular's 8 kB error budget | The first production build failed because `network.page.scss` exceeded the limit by 31 bytes. Styling was reduced rather than raising the configured budget; the subsequent build passed. | Session tool record; later builds passed with non-failing stylesheet budget warnings. |
| Brittle Staff-form test interaction | A synthetic DOM form-input test did not reliably update Angular `ngModel`. The brittle test was removed in favor of API payload contract tests; the final suite passed. | 2026-12-10 session record: 5 test files, 10 tests passed. |
| Dependency audit findings | `npm ci` reported one low and one high audit finding during the UI-preview work. They were not investigated or fixed as part of that task. | Session validation record; remains an explicit follow-up, not a resolved finding. |
| End-to-end confidence gap | Unit, build, format, and type checks passed, but no live browser walkthrough or frontend-to-backend smoke test was recorded. | Session validation records; live integration remains unverified. |

The summary reports **five defects found**, but does not identify all five individually. The table above includes only issues that can be tied to available session evidence; it does not infer the remaining items.

## 3. Case Study — Fixing the Build Without Weakening the Budget

The first production build failed because a component stylesheet exceeded the existing 8 kB error budget by 31 bytes. The implementation reduced the illustrative map styling and reran validation instead of increasing the budget. The build then passed. Later Staff UI work also passed the production build, with non-failing stylesheet-budget warnings recorded.

**Lesson:** A passing build is useful evidence, but the original failure should remain visible in the engineering record. Fixing the source preserves the intent of the size constraint; relaxing the threshold would only hide the regression.

## 4. Verification and Critical Reflection

The recorded workflow combines human review with automated checks. The summary reports seven reviews, including modified decisions, and the session records show a review finding corrected with a test. Later implementation records show successful production builds, formatting checks, TypeScript checking, and a 10-test CI suite. These checks do not replace a live browser and backend integration test, which remains outstanding.

> **Critical reflection:** AI assistance accelerated Metro Web UI and Staff-action implementation, API contract scaffolding, deployment configuration updates, and documentation. It also produced work that required human correction: a cascade-delete rule was fixed and tested, a stylesheet-budget failure needed a source-level reduction, and a brittle form test was replaced with contract-focused coverage. Dependency audit findings and live end-to-end verification remain unresolved. The generated usage summary itself has inconsistent totals and predates later session records, so its figures should not be treated as final until regenerated and reconciled. This evidence supports a simple conclusion: AI-generated work is a starting point, not proof of correctness; human review, targeted regression tests, build/type checks, and integration verification remain necessary.
