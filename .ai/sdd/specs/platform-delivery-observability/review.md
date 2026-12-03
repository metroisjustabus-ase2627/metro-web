# Specification Review — `platform-delivery-observability` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/platform-delivery-observability/`
- **Reviewed artifacts:** `requirements.md`, `design.md`, `tasks.md`, `docs/spec/requirements.md` v2, `ADR-004`, `ADR-005`, `nginx.conf`, `.github/workflows/*.yml`, `.github/CODEOWNERS`

## 1. Review Findings and Human Decisions

| Finding | Identified by (AI/Human) | Decision (accept/reject/defer) | Justification |
| --- | :---: | :---: | --- |
| **F1 — GitHub Pages removed in favor of DEI VM containers:** Rebuilding Angular for GitHub Pages violated Build Only Once, `CON-DEP-01..03`, and `/api/` proxying. | Human + AI | **Accept** | Replaced with immutable Nginx Docker image, runtime `envsubst` (`API_UPSTREAM`), `GET /health` SHA, and separated CI/CD/CDE workflows (`ADR-004`). |
| **F2 — Workflow security gaps & `CODEOWNERS` coverage:** `cd-dev.yml` used `workflow_run` without `event == 'push'` and `head_repository.full_name == github.repository`, `cd-dev.yml`/`cd-prod.yml` lacked 40-char SHA regex validation on `IMAGE_TAG`, `ci.yml` interpolated `${{ steps.meta.outputs.tags }}` directly in `run:`, and `CODEOWNERS` omitted `@pepeeemv`, `/docs/traceability.json`, `/AGENTS.md`, and `/CLAUDE.md`. | AI (Gemini 2.5 Pro) | **Accept (applied locally — note PAT `workflow` scope on push)** | Hardened all 3 workflows and `.github/CODEOWNERS` identically to `metro-core` (`WEB-PLT-T03`). |
| **F3 — `nginx.conf` `proxy_read_timeout 15s` exceeded `NFR-REL-01` (`<= 5 s`):** Previous `nginx.conf` allowed a single upstream call to hang for 15 s instead of `<= 5 s`. | AI (Gemini 2.5 Pro) | **Accept** | Tightened `nginx.conf` to `proxy_connect_timeout 5s`, `proxy_send_timeout 5s`, and `proxy_read_timeout 5s`, backed by planned `resilienceInterceptor` (`WEB-PLT-T04`). |
| **F4 — Missing frontend SDD folders & `docs/traceability.json`:** `metro-web` previously had only 1 of 9 SDD folders (`accounts-access`) and no `docs/traceability.json`. | AI (Gemini 2.5 Pro) | **Accept** | Created all 9 SDD folders (`.status` + 5 Markdown artifacts each) and 71-item `docs/traceability.json` aligned 1-to-1 with `metro-core`. |

## 2. Feature-Level Traceability Matrix

| Project source or documented assumption | Requirement ID | Design element | Task ID | Acceptance criterion |
| --- | --- | --- | --- | --- |
| `SRC-14`, `ADR-004` | `CON-CI-01`, `CON-CI-02` | `.github/workflows/ci.yml`, `Dockerfile` (`APP_VERSION`), `nginx.conf` `/health` | `WEB-PLT-T01`, `WEB-PLT-T06` | CI builds, tests, scans, and pushes SHA-tagged image once (`WEB-PLT-S1`) |
| `SRC-14`, `SRC-15`, `ADR-004` | `CON-CI-03`, `CON-CI-04` | `cd-dev.yml`, `cd-prod.yml` (`environment: production`, auto-rollback) | `WEB-PLT-T02`, `WEB-PLT-T05`, `WEB-PLT-T07` | Prod pauses for approval; failed `/health` rolls back (`WEB-PLT-S2`) |
| `SRC-15`, `ADR-004` | `CON-DEP-01..05` | `Dockerfile`, `docker-compose.{yml,dev.yml,prod.yml}`, Blue-Green Prod slots, `.gitleaks.toml` | `WEB-PLT-T01`, `WEB-PLT-T02`, `WEB-PLT-T05` | Containerized Dev & Prod DEI VMs, Blue-Green Prod rollout, zero committed secrets |
| `SRC-13` | `CON-TST-01` | Vitest + v8 coverage, Prettier, strict `tsc`, `npm audit`, Gitleaks, Playwright E2E | `WEB-PLT-T01`, `WEB-PLT-T06` | Automated test & static-analysis pyramid green in CI (`WEB-PLT-S4`) |
| `SRC-16`, `FB-M1`, `ADR-005` | `CON-PRC-01..04` | `.github/CODEOWNERS`, `.ai/logs/`, 9 `.ai/sdd/specs/` folders + `.status`, `docs/traceability.json` | `WEB-PLT-T03` | 71/71 traceability, full SDD workflow, human review gates (`WEB-PLT-S4`) |
| `SRC-15`, `SRC-17` | `NFR-OBS-01..03` | `GET /health` SHA JSON, `correlationInterceptor` (`X-Correlation-Id`), Nginx Prod metrics | `WEB-PLT-T01`, `WEB-PLT-T04`, `WEB-PLT-T05` | Health exposes SHA; correlation ID propagates to backend; Prod metrics scraped (`WEB-PLT-S3`) |
| `SRC-12`, `D-08`, `WEB-PLT-D1` | `NFR-REL-01` | `nginx.conf` `5 s` timeouts + `resilienceInterceptor` (`<= 5 s`, `<= 3` `GET` retries) | `WEB-PLT-T03`, `WEB-PLT-T04` | Delayed upstream fails cleanly in `<= 20 s` without hanging (`WEB-PLT-S3`) |
| `D-08` | `NFR-PERF-01` | `nginx.conf` gzip + `1y immutable` static asset caching | `WEB-PLT-T01` | Minimal frontend asset overhead during 50-VU load test |
| `SRC-15` | `NFR-SEC-03` | DEI Production VM Nginx TLS termination | `WEB-PLT-T05` | Production browser traffic encrypted over HTTPS |

## 3. Testability Challenge

Target requirement: **`NFR-REL-01` / `NFR-OBS-02`** (client timeout resilience and correlation ID propagation) — 3 verifiable scenarios without inventing business rules:

1. **Correlation ID attached automatically:** Any `HttpClient` call to `/api/v1/lines` automatically includes a non-empty UUID `X-Correlation-Id` header.
2. **Delayed `GET` terminates cleanly:** When a mocked `GET /api/v1/lines` stalls past `5 s` on every attempt, `resilienceInterceptor` performs at most 3 retries and emits a structured timeout error within `<= 20 s`.
3. **Mutations are not blindly retried:** A stalled `POST /api/v1/tickets/acquire` times out after `5 s` without automatic silent replay, allowing the UI's explicit Retry button to reuse `Idempotency-Key`.

## 4. Short AI-Use Record

- **Tool/model:** Antigravity (`Gemini 2.5 Pro`).
- **Representative instruction:** *"Create complete `platform-delivery-observability` SDD artifacts and 71-item `docs/traceability.json` in `metro-web`, tighten `nginx.conf` to 5 s timeouts (`NFR-REL-01`), harden `.github/workflows/*.yml` and `.github/CODEOWNERS`, and remove all course-session references."*
- **Review findings & human decision status:** Applied workflow, `CODEOWNERS`, and `nginx.conf` fixes locally (`F2`, `F3`); pending team sign-off and DEI VM provisioning (`WEB-PLT-T05..T07`). **Team sign-off 2026-12-03:** all decisions in `requirements.md` §4 accepted as proposed (`.ai/sdd/decision-log.md`).
