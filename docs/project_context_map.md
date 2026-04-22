# Project Context Map

This file is the repo-routing map for the first-wave Hushhtech skill system.

## Primary maintained surfaces

| Surface | Purpose | Default owner skill |
| --- | --- | --- |
| `README.md`, `CONTRIBUTING.md`, `SECURITY.md` | contributor-facing repo policy | `repo-context` |
| `.github/workflows` | PR checks, merge queue, smoke, deploy control | `repo-operations` |
| `scripts/ci`, `scripts/security` | CI orchestration and security checks | `repo-operations` |
| `docs` | maintained docs and governance references | `docs-governance` |
| `src/pages`, `src/components`, `src/hooks`, `src/services` | frontend product surfaces | `frontend` |
| `src/components/ui`, `src/components/hushh-tech-*`, `src/theme` | shared UI and design-system surfaces | `frontend-design-system` |
| `src/auth`, `src/resources/config`, sensitive `api/*` routes | auth, env, secret, and fail-closed risk | `security-audit` |
| `api`, `api/shared`, `server.js` | backend runtime and API contracts | `backend` |
| `tests`, `vitest.config.ts`, Playwright commands | proof selection and quality gates | `quality-contracts` |

## First-wave routing rules

1. If the request is "what do we do with this contributor PR?" start with `oss-contribution-triage`.
2. If the request is "which skill should own this repo surface?" start with `repo-context`.
3. If the request is "why are checks failing or not running?" use `repo-operations`.
4. If the request is "which tests prove this change?" use `quality-contracts`.
5. If the request is "is maintainer patching safe here?" use `security-audit` for auth, env, secrets, and sensitive API risk.
