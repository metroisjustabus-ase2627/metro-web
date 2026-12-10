# CI/CD pipeline metrics — metro-web (2026-12-10)

Source: GitHub Actions *Metrics export* run [48595506469](https://github.com/metroisjustabus-ase2627/metro-web/actions/runs/48595506469) on `main` @ `df94cd9`, generated 2026-12-10T16:40:38Z (job summary of `.github/workflows/metrics.yml`; the raw `runs.json`/`jobs.json` are in the run artifact `ci-metrics-metro-web`). Metrics M9 and M10 of `docs/metrics-plan.md`. First pipeline snapshot for metro-web.

Period: 2026-11-10 to 2026-12-10 · 39 runs (36 completed).

## Runs per workflow
| Workflow | Runs | Success | Failure | Skipped / cancelled | Success rate | Median duration |
|---|---|---|---|---|---|---|
| CD - Development (VM) | 6 | 4 | 0 | 2 | 100 % | 19s |
| CI | 30 | 26 | 4 | 0 | 87 % | 31s |

Success rate counts only runs that ended in success or failure. A skipped deployment means its guard condition was false (for example, no runner configured yet). The final CDE - Production run (`df94cd9`) was still waiting for approval when this export ran.

## Runs per branch and trigger
| Branch | Event | Runs | Failures |
|---|---|---|---|
| docs/web-sdd-traceability-and-ai-summary | pull_request | 1 | 0 |
| feature/ci-tests-quality | pull_request | 1 | 0 |
| feature/ci-tests-quality | push | 1 | 0 |
| feature/front-end | pull_request | 1 | 0 |
| feature/front-end | push | 6 | 2 |
| feature/sdd-specifications-and-fixes | pull_request | 1 | 0 |
| feature/sdd-specifications-and-fixes | push | 4 | 0 |
| main | push | 13 | 2 |
| main | workflow_dispatch | 3 | 0 |
| main | workflow_run | 5 | 0 |

## Failed runs (which gate stopped the change)
| Date | Workflow | Branch | Commit | Failed job(s) |
|---|---|---|---|---|
| 2026-11-17 14:28 | CI | main | 91bf7fa | – |
| 2026-11-24 14:01 | CI | main | a3136f8 | Build (Production Bundle), Static Analysis and Security Checks, Unit Tests (Vitest) |
| 2026-12-09 20:20 | CI | feature/front-end | f3c7eb7 | Static Analysis and Security Checks |
| 2026-12-10 11:36 | CI | feature/front-end | 217b369 | Static Analysis and Security Checks |

## Job durations (successful jobs)
| Job | Executions | Failures | Median duration |
|---|---|---|---|
| Build (Production Bundle) | 18 | 1 | 21s |
| Build (Production) | 8 | 0 | 21s |
| Build Project from Repository | 3 | 0 | 16s |
| Code quality | 6 | 0 | 15s |
| Deploy Immutable Image to Dev VM | 4 | 0 | 14s |
| Deploy development to GitHub Pages | 1 | 0 | 32s |
| Docker image (GHCR) | 5 | 0 | 1m 13s |
| Package Immutable Docker Image (GHCR) | 7 | 0 | 1m 28s |
| Static Analysis and Security Checks | 18 | 3 | 23s |
| Unit Tests (Vitest) | 18 | 1 | 23s |
| Unit tests | 6 | 0 | 20s |

## Recovery time on main
| Workflow | Failed at | Green again at | Time to recover |
|---|---|---|---|
| CI | 2026-11-17 14:28 | 2026-11-17 14:39 | 10m 32s |
| CI | 2026-11-24 14:01 | 2026-11-24 14:26 | 24m 28s |

