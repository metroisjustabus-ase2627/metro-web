# Team Contributions — Metro Web

> **Purpose:** Verified contribution summary for the final report across `metro-web`.
> **Attribution note:** Backed by dated session records in `.ai/logs/sessions/`, the reconciled `.ai/logs/summary.md` (`2026-12-11`: 4 sessions, 9 prompts, 53 file edits, 11 reviews, 100 min, 7 defects), and `docs/evidence/ci-metrics-metro-web-2026-12-10.md` (39 runs).

- **Daniel Ribeiro (`TitanGamer179`) — Deployment architecture and delivery constraints** *(estimated total project effort: ~70 h)*
  - Recorded work on removing GitHub Pages deployment in favor of an immutable Nginx container image.
  - Updated the Dev and production VM delivery model, canonical Passenger/Staff roles, architecture decision records, and accounts-access SDD materials.
  - Recorded verification across build, unit tests, Prettier, TypeScript, and Compose configurations.

- **Filippo Nicotra (`Philipnick`) — SDD, delivery-process review, and Prod ops** *(estimated total project effort: ~60 h)*
  - Reviewed SDD alignment against review feedback and updated specification/status artifacts.
  - Fixed Prettier formatting across 13 files, restored 5 s Nginx proxy timeouts, aligned Dev/Prod VM `.env` `NOTIFICATIONS_UPSTREAM` to `:8090`, merged PR #2/#3/#4 into `main` (`df94cd9`), and archived the 39-run pipeline metrics export (`docs/evidence/ci-metrics-metro-web-2026-12-10.md`).
  - Recorded work on VM deployment workflows and VM setup runbook.

- **Jose Francisco Muñoz Verdejo (`pepeeemv`) — Traceability, cross-repository SDD consistency, and live HTTP ticket bugfix** *(estimated total project effort: ~70 h)*
  - Verified shared requirements, decision-log, and metrics-plan copies across Metro Core and Metro Web.
  - Updated feature status records and requirement traceability entries across the specifications.
  - Fixed non-HTTPS `crypto.randomUUID()` ticket-purchase crash (`createIdempotencyKey()` with `crypto.getRandomValues()` fallback) in `tickets.page.ts`, added wallet ticket-ID display in `tickets.page.html`, and added 2 Vitest unit tests in `tickets.page.spec.ts` (`9f82054`, CI #40 12/12 Vitest green, `CDE-Prod` #2).

- **João (`ImaJellyfis`) — Angular UI, Metro Core integration, and verification** *(estimated total project effort: ~50 h)*
  - Implemented the passenger/staff UI preview and documented which screens initially used illustrative local data.
  - Added typed Metro Core calls and Staff command forms for stops, lines, schedules, disruptions, ticket types, and simulated validation.
  - Updated deployment defaults, formatting, Nginx proxy timeouts, README, and per-feature SDD tasks/validation records; pinned nested `vite` to `8.3.8` and hardened CI SCA to `npm audit --audit-level=high` (`0` vulnerabilities on `9d5bad3`).
  - Recorded build, unit-test, formatting, SCA, and TypeScript checks; live browser/backend verification remains outstanding.

## Contribution Evidence and Caveats

The session logs and reconciled `.ai/logs/summary.md` (`2026-12-11`) establish the activities above. Confirmed total team effort across both repositories is approximately **250 h** (Daniel ~70 h, Jose Francisco Muñoz Verdejo ~70 h, Filippo Nicotra ~60 h, João ~50 h).
