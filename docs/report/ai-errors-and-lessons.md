# AI-Assisted Development Errors, Fixes, and Lessons — Metro Web

> **Purpose:** Evidence for the final report's AI/agent process, verification, and critical-analysis sections.
> **Evidence:** `.ai/logs/summary.md`, `.ai/logs/sessions/`, and the frontend-preview SDD validation record.
> **Scope:** Metro Web only. This report does not attribute defects to Metro Core.

## 1. Summary of Recorded Outcomes

The reconciled usage summary (`2026-12-11`, regenerated via `node .ai/logs/tools/report.mjs`) reports 4 sessions, 9 prompts (2.3 avg), 53 agent file edits, 7 defects found in AI output, 11 human reviews, 73% accepted decisions, 27% modified decisions, and 100 minutes of review/fix time. The incidents below are limited to items identifiable in the session records; test limitations are listed separately rather than counted as confirmed product defects.

| ID | Category | Finding | Detection and resolution | Status |
| --- | --- | --- | --- | :---: |
| **WEB-AI-01** | Data integrity (`FR-VAL-01`) | A reviewed change used an incorrect cascade-delete behavior. | Human review caught the relationship behavior; it was corrected and a regression test was added. | Fixed |
| **WEB-AI-02** | Build / stylesheet budget | The first production build exceeded the 8 kB component-style error budget by 31 bytes in `network.page.scss`. | Reduced illustrative map styling instead of raising the budget; subsequent production build passed. | Fixed |
| **WEB-AI-03** | Test reliability | A synthetic form-input test did not reliably update Angular `ngModel`. | Removed the brittle UI test and added API payload contract coverage; final CI test run passed 10 tests across five files. | Replaced with focused tests |
| **WEB-AI-04** | Dependency hygiene | Earlier `npm audit` reported dev/transitive advisories (`css-what` moderate, `vite` 8.3.0-8.3.2 high via `@angular/build`). | Pinned nested `vite` to `8.3.8` in `package.json`/`package-lock.json` (`ed614f0` / `23ea152`) and tightened `.github/workflows/ci.yml` to `npm audit --audit-level=high` (`9d5bad3`); `npm audit` now reports **0 vulnerabilities**. | Fixed |
| **WEB-AI-05** | Verification completeness | No live browser walkthrough or frontend-to-backend smoke test was recorded. | Build, tests, formatter, and TypeScript checks passed, but they do not prove deployed proxy routing or end-to-end staff flows. | Open verification gap |

`WEB-AI-03` and `WEB-AI-05` are process/test-quality findings, not confirmed production defects. Two additional Dec 10 defects (Prettier/proxy fixes in `7da13d7` and VM `.env` `NOTIFICATIONS_UPSTREAM` alignment in `cbd4a9f`) bring the reconciled review log total to 7 defects across 11 reviews.

## 2. Detailed Case Studies

### Case Study 1 — Relationship Semantics Needed Human Review

- **What went wrong:** A change associated with `FR-VAL-01` used an incorrect cascade-delete behavior.
- **How it was caught:** Human review explicitly recorded the cascade-delete issue.
- **Resolution:** The behavior was corrected and a test was added.
- **Lesson:** ORM relationship settings can encode destructive behavior that compiles and may pass happy-path tests. Review persistence semantics and include regression coverage for deletion boundaries.

### Case Study 2 — Build Budget Failure Was Fixed at the Source

- **What went wrong:** The initial Angular production build failed because `network.page.scss` exceeded the 8 kB component-style error budget by 31 bytes.
- **Resolution:** The illustrative map styling was reduced; the configured budget was not increased. Later builds passed, with non-failing stylesheet budget warnings still noted.
- **Lesson:** A budget failure should trigger an inspection of the generated bundle and source styles before changing the limit. A passing build after reducing the source preserves the original performance constraint.

### Case Study 3 — Test-Harness Assumptions Were Replaced With Contract Tests

- **What went wrong:** A Staff form test dispatched synthetic input events, but the test harness did not reliably synchronize those events with Angular `ngModel`.
- **Resolution:** The brittle submit test was removed. Focused API service tests assert command paths and payloads, and the final test suite passed.
- **Lesson:** Tests should validate user-visible behavior with a reliable Angular fixture or test the API contract directly. A failing test caused by an unreliable harness should not be mistaken for a backend/API failure.

## 3. Verification Limits and Follow-Up

- The recorded checks include successful production builds, `npm run test:ci`, Prettier, and strict TypeScript checking.
- The later Staff implementation passed 10 tests across five files; the production build emitted non-failing component stylesheet-budget warnings.
- The browser and live Metro Core/Notifications integration were not smoke-tested. Runtime environment overrides and host-port routing should be verified in the target deployment environment.
- Dependency hygiene (`WEB-AI-04`) is closed on `main` (`9d5bad3`): `npm audit` reports **0 vulnerabilities** across all prod and dev dependencies, and CI enforces `npm audit --audit-level=high`.
- The AI usage summary has been regenerated cleanly (`2026-12-11`: `4 sessions, 9 prompts, 53 file edits, 11 reviews, 100 min, 7 defects`), alongside the 39-run pipeline metrics export (`docs/evidence/ci-metrics-metro-web-2026-12-10.md`).

## 4. Ready-to-Paste Critical Reflection

> **Critical reflection on AI-assisted Metro Web development:** AI assistance accelerated the Angular UI, Staff mutation forms, API service contracts, deployment configuration, and documentation. Independent review still caught an incorrect cascade-delete behavior, and the first production build exposed a stylesheet-budget regression that required a source-level fix. A brittle form test was replaced with API contract tests rather than treated as evidence of an API defect, and dev-dependency advisories were remediated via `vite 8.3.8` override (`0` `npm audit` vulnerabilities on `9d5bad3`). Build, formatting, TypeScript, SCA, and unit-test checks passed (5 files, 10 tests, 28.54% line coverage), while live browser-to-backend smoke testing remains the main follow-up. These results show that AI output needs human review, regression tests, reproducible build checks, and explicit integration verification before it can be considered complete.
