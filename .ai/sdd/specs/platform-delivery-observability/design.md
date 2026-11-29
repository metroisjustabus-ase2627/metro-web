# Feature Design — `platform-delivery-observability` (`metro-web`)

- **Feature folder:** `.ai/sdd/specs/platform-delivery-observability/`
- **Traces to:** `CON-CI-01..04`, `CON-DEP-01..05`, `CON-TST-01`, `CON-PRC-01..04`, `NFR-OBS-01..03`, `NFR-REL-01`, `NFR-PERF-01`, `NFR-SEC-03`, `ADR-004`, `ADR-005`

## 1. Architecture, Infrastructure Components, and Responsibilities

- **Immutable Container (`Dockerfile` + `nginx.conf`):**
  - Multi-stage Node 24 -> Nginx 1.27 Alpine build (`Build Only Once`).
  - Bakes `APP_VERSION` commit SHA into `/usr/share/nginx/html/health.json` served at `GET /health` (`NFR-OBS-01`, `CON-CI-02`).
  - Templates `API_UPSTREAM` at container startup via Nginx `envsubst` with `proxy_connect_timeout 5s`, `proxy_send_timeout 5s`, `proxy_read_timeout 5s` (`NFR-REL-01`), gzip compression, and immutable hashed-asset caching (`NFR-PERF-01`).
- **CI / CD / CDE Workflows (`.github/workflows/`):**
  - `ci.yml`: `build` (`ng build`), `test` (Vitest + v8 coverage), `quality` (Prettier, strict `tsc`, blocking `npm audit`, Gitleaks OSS), `artifact` (GHCR immutable SHA image push on `main`; `env:` quarantine on summary step).
  - `cd-dev.yml`: `workflow_run` guarded by `event == 'push' && head_repository.full_name == github.repository`, 40-char SHA regex check, DEI Dev self-hosted runner deploy + `/health` SHA check + auto-rollback.
  - `cd-prod.yml`: manual `workflow_dispatch` + 40-char SHA regex check + GitHub `production` approval gate + Blue-Green slot deployment (`ADR-004`) + `/health` SHA check + instant rollback.
- **Angular Cross-Cutting Interceptors (`src/app/core/http/`):**
  - `correlationInterceptor`: adds `X-Correlation-Id: crypto.randomUUID()` on every `/api/` request (`NFR-OBS-02`).
  - `resilienceInterceptor`: enforces RxJS `timeout(5000)` and bounded retry (`count: 3` with backoff on `GET` requests only, `WEB-PLT-D1`, `NFR-REL-01`), mapping timeouts to a clean user error object.
- **System / E2E Testing (`e2e/`):**
  - Playwright E2E suite running in CI/Dev runner against Docker Compose (`metro-web`, `metro-core`, `postgres`, `rabbitmq`, `metro-notifications`).

## 2. Interfaces, Cross-Boundary Interactions, and Pipeline Flow

| Boundary | Interaction Type | Protocol / Contract | Failure Case & Handling |
| --- | :---: | --- | --- |
| Browser -> Nginx TLS -> `metro-web` container | Synchronous | HTTPS -> HTTP/1.1 (`GET /health`, static assets, `/api/` proxy) | Asset caching (`1y immutable`), SPA fallback to `/index.html`, proxy timeout `5 s` (`NFR-REL-01`). |
| `metro-web` Nginx -> `metro-core` / `Metro.Notifications` | Synchronous | HTTP/JSON (`X-Correlation-Id` forwarded) | `502`/`503`/`504` isolated to affected UI module (`NFR-AV-02`); `GET` retries capped at 3 (`<= 20 s` total). |
| GitHub Actions `cd-dev.yml` / `cd-prod.yml` -> DEI VMs | Outbound runner poll (HTTPS 443) | GitHub Actions self-hosted runner | Fork PR blocked by `event == 'push'` & `head_repository` check; unhealthy `/health` aborts switch and rolls back. |

```mermaid
flowchart LR
    PUSH["Push / PR"] --> CI["ci.yml (CI): ng build + Vitest + Prettier + tsc + npm audit + Gitleaks"]
    CI -->|"main push only"| GHCR["GHCR Immutable Nginx Image (:40-char-sha)"]
    GHCR -->|"workflow_run push+same-repo"| CDDEV["cd-dev.yml (CD): DEI Dev Runner + /health SHA + Rollback"]
    CDDEV -->|"Manual dispatch + Prod Approval Gate"| CDPROD["cd-prod.yml (CDE): Blue-Green Slot Start -> /health + Smoke -> Switch / Rollback"]
```

## 3. Design Decisions, Alternatives Considered, Assumptions, and Unresolved Questions

| Decision Area | Chosen Design | Alternative Considered | Rationale | Status |
| --- | --- | --- | --- | --- |
| Hosting (`ADR-004`) | Containerized Nginx on DEI Dev & Prod VMs with runtime `envsubst` | GitHub Pages static deploy | GitHub Pages breaks Build Only Once, container deployment (`CON-DEP-01`), `/health` SHA, and `/api/` proxying | Confirmed (`ADR-004`) |
| Production rollout (`CON-DEP-04`) | Blue-Green slots behind Prod Nginx TLS reverse proxy | Big Bang in-place container recreate | Zero downtime, instant rollback, complies with `CON-DEP-04` | Confirmed (`ADR-004`) |
| Client retry policy (`WEB-PLT-D1`) | Retry only `GET` (`<= 3` times, `<= 5 s` timeout); explicit user Retry for mutations | Blind auto-retry on all `POST`/`PUT` calls | Avoids accidental duplicate mutations while satisfying `NFR-REL-01` | Proposed — pending team review |

## 4. Failure Handling, Security, and Consistency Considerations

- **Workflow supply-chain hardening:** Zero `pull_request_target`; `cd-dev.yml` checks `workflow_run.event == 'push'` and `head_repository.full_name == github.repository`; `IMAGE_TAG` validated against `^[0-9a-f]{40}$`; `ci.yml` passes `steps.meta.outputs.tags` via `env:`.
- **Governance protection:** `.github/CODEOWNERS` protects `.github/workflows/`, `CODEOWNERS`, `Dockerfile`, `nginx.conf`, `docker-compose*.yml`, `AGENTS.md`, `CLAUDE.md`, `docs/spec/`, `docs/adr/`, `docs/traceability.json`, and `.ai/`.
- **Zero secrets in browser bundle:** All runtime upstream URLs stay server-side in Nginx `envsubst`; zero API secrets or credentials are compiled into Angular JS bundles (`CON-DEP-05`).
