# CI Governance

This document describes the current Hushhtech PR and deploy lanes that the OSS contribution triage skill should trust.

## PR lanes

### `PR Intake`

- file: `.github/workflows/pr-intake.yml`
- trigger: `pull_request_target`
- purpose: always-visible PR intake guidance, especially for forks and first-time contributors

### `PR Agent`

- file: `.github/workflows/pr-agent.yml`
- trigger: `pull_request_target` plus `issue_comment` slash-command follow-up on the PR thread
- purpose: first automated code review before maintainer review

### `PR Validation`

- file: `.github/workflows/ci.yml`
- trigger: `pull_request`
- purpose: authoritative pre-merge code-executing checks

Current check surface:

1. `DCO`
2. `Secret Scan`
3. `Env Contract Check`
4. `PR Hygiene`
5. `Web Validation`
6. `Lint`
7. `Security Audit`
8. `CI Status Gate`

## Queue and post-merge lanes

### `Queue Validation`

- file: `.github/workflows/queue-validation.yml`
- trigger: `merge_group`
- purpose: authoritative freshness-at-merge-time validation

### `Main Post-Merge Smoke`

- file: `.github/workflows/main-post-merge-smoke.yml`
- trigger: `push` to `main`
- purpose: post-merge deploy-eligibility proof on landed `main` SHA

## Deploy lanes

### `Deploy to UAT`

- file: `.github/workflows/deploy-uat.yml`
- trigger: successful `Main Post-Merge Smoke` via `workflow_run`, plus optional manual dispatch with `sha`
- purpose: UAT promotion from a green `main` SHA

### `Deploy to PROD`

- file: `.github/workflows/deploy-prod.yml`
- purpose: manual promotion from an approved green `main` SHA

### `Deploy Email Template API`

- file: `.github/workflows/deploy-cloud-run.yml`
- trigger: `push` to `main` for `cloud-run/email-template-api/**`, plus manual dispatch
- purpose: standalone Cloud Run deployment for the email-template API surface

## Triage implications

1. `PR Agent` is an input, not merge authority.
2. `PR Validation` is the main pre-merge check surface.
3. `Queue Validation` matters for freshness and merge authority, not contributor patch review.
4. `Main Post-Merge Smoke` gates the automatic UAT promotion path for the website lane, while `Deploy Email Template API` is a separate main-branch service deploy lane.
5. For fork PRs, a maintainer may still need to approve code-executing workflows before the full CI story is visible.
