# Feature Specification — `platform-delivery-observability` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/platform-delivery-observability/`
- **Parent system spec:** `docs/spec/requirements.md` v2 (`CON-CI-01..04`, `CON-DEP-01..05`, `CON-TST-01`, `CON-PRC-01..04`, `NFR-OBS-01..03`, `NFR-REL-01`, `NFR-PERF-01`, `NFR-SEC-03`; decision `D-08`)
- **Related ADRs:** `docs/adr/ADR-004-vm-deployment-and-ci-cde-cd-separation.md`, `docs/adr/ADR-005-specifications-artifacts-vs-prompts.md`
- **Status:** Approved 2026-12-03 — team sign-off: proposals by Pepe and Daniel accepted by Filippo (majority of the team); see `.ai/sdd/decision-log.md`

## 1. Feature Description, User Stories, and Context

Governs the cross-cutting frontend delivery and operational platform for `metro-web`: separated CI (`ci.yml`), Dev CD (`cd-dev.yml`), and Prod CDE (`cd-prod.yml`) workflows; Build Only Once immutable Nginx containers (`Dockerfile`, `nginx.conf` `envsubst` runtime `API_UPSTREAM`, `GET /health` SHA); Blue-Green production release switching (`CON-DEP-04`, `ADR-004`); workflow security & `CODEOWNERS` governance; HTTP timeout/retry and `X-Correlation-Id` interceptors (`NFR-REL-01`, `NFR-OBS-02`); Playwright E2E automation (`CON-TST-01`); Production HTTPS (`NFR-SEC-03`); and SDD + AI audit governance (`CON-PRC-01..04`).

### User Stories
- **US-WEB-PLT-01:** As a **Developer / Maintainer**, I want CI to verify `ng build`, Vitest + coverage, Prettier, strict `tsc`, `npm audit`, and Gitleaks before publishing one immutable SHA-tagged Nginx image, so that broken or vulnerable frontend changes never deploy.
- **US-WEB-PLT-02:** As an **Operator**, I want automated CD to the DEI Dev VM and manually gated Blue-Green CDE to the DEI Prod VM verifying `GET /health` (`Healthy` + exact SHA) with automatic rollback, so that frontend releases deploy safely without GitHub Pages rebuilds.
- **US-WEB-PLT-03:** As a **User / Operator**, I want every browser API call to propagate `X-Correlation-Id`, terminate cleanly within bounded timeouts (`<= 5 s` attempt / `<= 20 s` total), and run over HTTPS in Production, so that failures never hang the UI and can be traced across services.

### Supporting Project Statement Passages (`v1.1`, 2026-11-17)
- **Communication and Integration [`SRC-12`]:** *"synchronous and asynchronous communication, failures, retries, duplicates, consistency"*.
- **Testing and Verification [`SRC-13`]:** *"unit, integration, system, interface, static analysis, failure and recovery tests"*.
- **CI/CDE/CD [`SRC-14`]:** *"build, test, quality checks, versioned artifacts, gates, traceability"*.
- **Deployment and Infrastructure [`SRC-15`]:** *"dev and prod environments, self-hosted runner, containers, deployment strategy, secrets, persistent data"*.
- **AI-Assisted and Agentic Engineering [`SRC-16`]:** *"AI used across the lifecycle; evidence of delegated tasks, human intervention, validation and rework"*.
- **Project Phases — Deployment and Monitoring [`SRC-17`]:** *"monitoring and observability mechanisms"* to detect and diagnose failures.
- **Milestone 1 Feedback [`FB-M1`]:** *"log the prompts; correct FR and NFR; state what is out of scope; deeper specification framework"*.

### Actors, Inputs, Outputs, and External Dependencies
- **Actors:** `Developer`, `Code Owner` (`.github/CODEOWNERS`), `Release Approver` (`production` GitHub environment), `CI/CD Runner` (GitHub-hosted + DEI Dev/Prod self-hosted runners).
- **Inputs:** Git pushes/PRs, `workflow_dispatch` 40-char Git SHA `image_tag`, runtime `API_UPSTREAM` / `NOTIFICATIONS_UPSTREAM` env vars, `.ai/logs/sessions/*.jsonl`.
- **Outputs:** Immutable GHCR image (`ghcr.io/metroisjustabus-ase2627/metro-web:<sha>`), Vitest v8 coverage artifacts, `GET /health` JSON (`status`, `service`, `version`), `X-Correlation-Id` HTTP headers, Playwright E2E reports, `.ai/logs/summary.md`, `docs/traceability.json`.
- **External components / interfaces:** GitHub Actions + GHCR, DEI Ubuntu VMs (`my.dei.uc.pt`), Docker + Nginx 1.27 Alpine, Production TLS reverse proxy, Prometheus/Grafana metrics (`metro-core` observability stack), Gitleaks OSS.

### Scope and Boundaries
- **In scope:** All 20 cross-cutting requirements listed in §2 (`CON-CI-01..04`, `CON-DEP-01..05`, `CON-TST-01`, `CON-PRC-01..04`, `NFR-OBS-01..03`, `NFR-REL-01`, `NFR-PERF-01`, `NFR-SEC-03`) for `metro-web` plus GitHub Actions & `CODEOWNERS` security hardening.
- **Out of scope:** Multi-region CDN/HA (`docs/spec/requirements.md` §7), GitHub Pages static hosting (explicitly rejected in `ADR-004`).

## 2. Requirements (EARS + Origin, ISO/IEC/IEEE 29148 — Singular)

| ID | Statement (EARS) | Source | Origin | Pri |
| --- | --- | --- | :---: | :---: |
| `CON-CI-01` | On every push or pull request to tracked branches, CI (`ci.yml`) shall automate Angular production build, Vitest unit tests with coverage, Prettier format check, strict TypeScript type-check, blocking `npm audit`, Gitleaks secret scan, and Docker image packaging, while separate workflows run Dev CD (`cd-dev.yml`) and Prod CDE (`cd-prod.yml`). | SRC-14 | S | Must |
| `CON-CI-02` | Every successful CI run on `main` shall publish one immutable GHCR Nginx Docker image tagged with the exact 40-character commit SHA (`APP_VERSION`), traceable from commit to GHCR image to `GET /health`. | SRC-14 | S | Must |
| `CON-CI-03` | Automated CI validation gates plus GitHub `production` environment manual approval shall block promotion of `metro-web` to Production whenever build, tests, static analysis, security scans, or E2E checks fail. | SRC-14 | S | Must |
| `CON-CI-04` | Every Dev or Prod deployment of `metro-web` shall verify `GET /health` (`status == "Healthy"` and `version == IMAGE_TAG`) and automatically roll back to the previous healthy SHA on failure. | SRC-14, SRC-15 | S | Must |
| `CON-DEP-01` | `metro-web` shall run exclusively inside an Nginx Docker container (`Dockerfile`, `docker-compose.{yml,dev.yml,prod.yml}`), never on GitHub Pages (`ADR-004`). | SRC-15 | S | Must |
| `CON-DEP-02` | Development and Production `metro-web` instances shall run on separate DEI Ubuntu VMs configured reproducibly from version-controlled compose files (`docker-compose.{dev,prod}.yml`) and runtime `API_UPSTREAM`. | SRC-15 | S | Must |
| `CON-DEP-03` | The DEI Development VM self-hosted runner shall deploy `metro-web` to Dev and execute system/Playwright E2E tests against the containerized stack. | SRC-15 | S | Must |
| `CON-DEP-04` | Production `metro-web` releases shall use **Blue-Green** slot switching (`blue`/`green` container slots behind the DEI Production Nginx TLS reverse proxy per `ADR-004`), rejecting Big Bang container recreate in Production. | SRC-15 | S + T (ADR-004) | Must |
| `CON-DEP-05` | Runtime configuration (`API_UPSTREAM`, `WEB_HOST_PORT`) shall live in `.env.dev`/`.env.prod` outside Git; zero secrets shall be committed, enforced by CI Gitleaks scanning (`.gitleaks.toml`). | SRC-15 | S | Must |
| `CON-TST-01` | `metro-web` shall automate Vitest unit/component tests, Prettier formatting, strict TypeScript checks, `npm audit`, Gitleaks, and Playwright system/E2E tests in CI/CD. | SRC-13 | S | Must |
| `CON-PRC-01` | AI outputs in `metro-web` shall be treated as unverified until reviewed by a human and verified by executable checks (`.github/CODEOWNERS`, `.status` phase gates). | SRC-16 | S | Must |
| `CON-PRC-02` | Every significant AI interaction in `metro-web` shall be logged under `.ai/logs/sessions/<member>/*.jsonl` and aggregated into `.ai/logs/summary.md` via `node .ai/logs/tools/report.mjs`. | SRC-16, FB-M1 | S | Must |
| `CON-PRC-03` | End-to-end traceability from project source to requirement ID, design element, task ID, test, and code artifact shall be maintained in every feature `review.md` and `docs/traceability.json`. | SRC-14, SRC-16 | S | Must |
| `CON-PRC-04` | Specifications shall follow the team's SDD workflow (`.ai/steering/*` + `.ai/sdd/specs/<feature>/{.status,requirements,design,tasks,review,validation}.md`), where the specification prevails over code (SDD Rule #1). | FB-M1 | S | Must |
| `NFR-OBS-01` | `metro-web` Nginx shall expose `GET /health` returning HTTP `200` with JSON `{"status":"Healthy","service":"metro-web","version":"<commit-sha>"}`. | SRC-15, SRC-17 | D | Must |
| `NFR-OBS-02` | An Angular HTTP interceptor (`correlationInterceptor`) shall generate and attach `X-Correlation-Id` (UUID) on every `/api/` request and forward it through Nginx to `metro-core` / `Metro.Notifications` so one browser action can be traced end-to-end. | SRC-17 | D | Must |
| `NFR-OBS-03` | Production Nginx access/error metrics for `metro-web` shall feed the shared DEI Prod Prometheus/Grafana observability stack alongside backend request/error/latency/queue metrics and alert rules. | SRC-17 | S + T | Must |
| `NFR-REL-01` | Both Nginx proxy directives (`proxy_connect_timeout 5s`, `proxy_send_timeout 5s`, `proxy_read_timeout 5s`) and Angular `resilienceInterceptor` (timeout `<= 5 s`, max `3` idempotent `GET` retries, total `<= 20 s`) shall prevent hanging UI requests and surface a defined error state (`D-08`). | SRC-12 | S + T (D-08) | Must |
| `NFR-PERF-01` | Static Angular bundles shall use hashed immutable caching (`Cache-Control: public, max-age=31536000, immutable`) and gzip compression in `nginx.conf` so browser overhead does not degrade the `<= 500 ms` p95 consultation target (`D-08`). | — | T (D-08) | Should |
| `NFR-SEC-03` | All Production browser traffic to `metro-web` shall be served exclusively over HTTPS via the DEI Production TLS reverse proxy. | SRC-15 | T | Should |

## 3. Acceptance Scenarios (Given / When / Then)

```gherkin
Scenario: WEB-PLT-S1 — CI validates build, tests, quality, and publishes immutable SHA image (CON-CI-01, CON-CI-02, CON-DEP-05)
  Given a push to main passing ng build, Vitest coverage, Prettier, strict tsc, npm audit, and Gitleaks
  When the artifact job completes
  Then ghcr.io/metroisjustabus-ase2627/metro-web:<40-char-sha> is published once
  And GET /health inside the container returns {"status":"Healthy","service":"metro-web","version":"<40-char-sha>"}

Scenario: WEB-PLT-S2 — Failed /health or SHA mismatch aborts Blue-Green switch and rolls back (CON-CI-04, CON-DEP-04, NFR-OBS-01)
  Given Production VM running healthy metro-web SHA_1 in active slot "blue"
  When cd-prod.yml deploys broken image SHA_2 to inactive slot "green" and /health fails or reports stale SHA
  Then live traffic stays on "blue" (SHA_1), "green" stops, and the workflow exits non-zero

Scenario: WEB-PLT-S3 — Angular HTTP client attaches X-Correlation-Id and fails fast on delayed upstream (NFR-OBS-02, NFR-REL-01)
  Given a simulated backend endpoint delaying responses beyond 5 seconds
  When an Angular HttpClient GET request runs through correlationInterceptor and resilienceInterceptor
  Then the outgoing request carries a UUID X-Correlation-Id header
  And after at most 3 bounded retries (<= 20 s total) the UI receives a structured timeout error and never hangs

Scenario: WEB-PLT-S4 — SDD, traceability, and workflow security checks pass (CON-TST-01, CON-PRC-01..04)
  Given branch feature/sdd-specifications-and-fixes in metro-web
  When automated audit checks run against docs/spec/requirements.md, .ai/sdd/specs/, docs/traceability.json, .github/CODEOWNERS, and .github/workflows/
  Then all 71 requirements are mapped 1-to-1, all 9 feature folders contain complete SDD artifacts, and workflows enforce anti-pwn-request protections
```

## 4. Assumptions, Team Decisions, and Open Questions

| ID | Type | Statement | Reason | Status |
| --- | --- | --- | --- | --- |
| `WEB-PLT-D1` | Decision | `resilienceInterceptor` retries **only idempotent `GET` requests** (max `3` attempts, `<= 5 s` timeout each); `POST`/`PUT`/`DELETE` mutations enforce `<= 5 s` timeout and expose an explicit user Retry button (reusing `Idempotency-Key` on `POST /tickets/acquire`). | Prevents unintended duplicate mutations while strictly satisfying `NFR-REL-01`. | Accepted 2026-12-03 (as proposed) |
| `ADR-004` | Decision | Production uses Blue-Green upstream switching on the DEI Production VM (`CON-DEP-04`), never Big Bang recreate and never GitHub Pages. | Guarantees zero-downtime release and instant rollback (`CON-CI-04`). | Confirmed (`ADR-004`) |
| `WEB-PLT-D2` | Decision | Workflow security baseline mirrors `metro-core`: zero `pull_request_target`, `cd-dev.yml` `workflow_run` checks `event == 'push'` and `head_repository.full_name == github.repository`, 40-char SHA regex check on `IMAGE_TAG`, `env:` quarantine in `ci.yml`, and full `CODEOWNERS` protection across `.github/` and `.ai/`. | Eliminates fork pwn-request and script-injection vectors. | Confirmed |
