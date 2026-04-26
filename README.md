# Hushh Tech Website

This repository is the public web and app wrapper for Hushh product surfaces. It contains the frontend, serverless wrapper routes, Supabase assets, tests, and documentation that shape the public experience around Hushh production services.

Repository URL: https://github.com/hushh-labs/hushh_Tech_website  
Live Site: https://hushh.ai

---

## Table of Contents

- [What this repo is](#what-this-repo-is)
- [What this repo is not](#what-this-repo-is-not)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Project Layout](#project-layout)
- [Production Model](#production-model)
- [Governance](#governance)
- [Safe Contribution Areas](#safe-contribution-areas)
- [Contributing](#contributing)
- [Security](#security)

---

## What this repo is

- A public wrapper and integration layer around Hushh web experiences
- A place for UI, UX, API wrapper, docs, test, and safe infrastructure contributions
- A production-backed repository that is maintained with protected branches, CODEOWNERS review, and maintainer-controlled deploys

## What this repo is not

- A source of production secrets, service-account keys, or private credentials
- A promise that every internal service or deployment detail is exposed here
- A safe place to commit `.env` files, `.p8` keys, service-account JSON, or vendor API keys

---

## Tech Stack

Here's what this project is built with:

 Layer                    =>                Technology 
 Framework                =>               React 18 + TypeScript 
 Build Tool               =>                Vite 
 Styling                  =>               Tailwind CSS 
 Database                 =>                Supabase 
 API Routes               =>                Serverless (Vercel) 
 Testing                  =>                Vitest 
 Content                  =>                MDX 
 Deployment               =>                Vercel 

---

## Prerequisites

You'll need these installed before you start:

- **Node.js** v18 or higher — https://nodejs.org/
- **npm** v9 or higher (comes with Node.js)
- **Git** — https://git-scm.com/

Quick check:

```bash
node --version
npm --version
git --version
```

## Getting Started

### 1. Fork the repo

Hit the **Fork** button on the top right of this page.

### 2. Clone your fork

```bash
git clone https://github.com/YOUR_USERNAME/hushh_Tech_website.git
cd hushh_Tech_website
```

### 3. Install dependencies

```bash
npm ci
```

### 4. Set up environment variables

```bash
cp .env.example .env
```

Fill in the required values. You'll need valid Supabase and API credentials to run the full app locally. Reach out to the maintainers if you need dev access.

### 5. Start the dev server

```bash
npm run dev
```

Opens at `http://localhost:5173` by default.

---

## Available Scripts

| Command | What it does |
|---------|-------------|
| `npm ci` | Clean install of dependencies |
| `npm run dev` | Start local dev server |
| `npm run build` | Production build |
| `npm run test` | Run tests |
| `npm run security:gitleaks` | Scan for accidentally committed secrets |

---

## Production model

- Production secrets belong in GCP Secret Manager or the minimal server-side secret store needed for a specific runtime
- `main` is protected and intended to move through pull requests, checks, and maintainer review
- `develop` is also protected and used for collaboration only; deployments promote from green `main` SHAs
- Public contributors should assume that production infra, credentials, and secret rotation stay maintainer-owned

## Governance

- `@ankitkumarsingh1702` is the default codeowner and required approving reviewer for protected branches
- automated CI, env checks, lint checks, and AI review are advisory or blocking based on repository rules
- DCO sign-off is expected on commits for contribution traceability
- deployments are gated by post-merge smoke and promoted by approved SHAs instead of raw branch pushes
- fork PRs may need maintainer approval before untrusted code-executing workflows can run

## Safe contribution areas

- frontend components and routes under `src/`
- wrapper APIs under `api/`
- docs, issue templates, and contributor tooling
- tests and smoke coverage
- safe build, CI, and repo-health improvements that do not expose or require secrets

## Maintainer-owned or sensitive areas

- secret rotation and vendor credential management
- deploy credentials and service-role material
- production GCP and Supabase configuration
- destructive git history rewrites and incident/security response

---

## Contributing

Read these before opening a PR:

- [CONTRIBUTING.md](CONTRIBUTING.md)
- [SECURITY.md](SECURITY.md)
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- [SUPPORT.md](SUPPORT.md)
- [LICENSE](LICENSE)
- [NOTICE](NOTICE)

---

## Project layout

- `src/` — Active frontend code and route modules
- `api/` — Serverless wrapper endpoints
- `supabase/` — Edge functions, migrations, and local Supabase assets
- `cloud-run/` — Standalone service deployments
- `scripts/` — Operational and repo-maintenance scripts
- `docs/` — Architecture, runbooks, and contributor-facing documentation
- `tests/` — Vitest coverage and route-level verification
- `public/` — Static assets served directly by Vite

---

## Repo conventions

- Keep runtime app code in `src/`
- Keep timestamped DB changes in `supabase/migrations/`
- Keep historical or manual SQL in `supabase/manual-sql/`
- Keep repo-entrypoint files in the root; move product docs into `docs/`
- Prefer PR-sized, decision-clear changes over broad mixed diffs
- Follow Apache-2.0 contribution expectations for attribution, notice handling, and review traceability
- Use `git commit -s` so commit history carries a DCO sign-off

## Security

Don't commit secrets, tokens, API keys, or `.env` files. Don't report vulnerabilities through public issues. See [SECURITY.md](SECURITY.md) for the full policy.