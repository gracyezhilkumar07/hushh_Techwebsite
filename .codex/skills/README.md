# Hushhtech Codex Skills

This directory contains the first-wave Codex skill system for Hushhtech.

The first rollout is intentionally OSS-first. It is optimized for:

1. contributor PR intake
2. maintainer triage after agent review and CI
3. deterministic routing into the right owner skill

## Wave 1 skills

Owner skills:

1. `repo-context`
2. `oss-contribution-triage`
3. `repo-operations`
4. `security-audit`
5. `docs-governance`
6. `frontend`
7. `backend`

Spoke skills:

1. `quality-contracts`
2. `frontend-design-system`
3. `backend-api-contracts`

## Current workflow packs

1. `contribution-triage`

This is the first implemented workflow pack. It classifies incoming pull requests into one of four maintainer outcomes:

1. `Merge`
2. `Patch-and-merge`
3. `Request changes`
4. `Discard/close`

## How to use this skill fleet

1. Start with `repo-context` when the affected surface is not yet clear.
2. Start with `oss-contribution-triage` when the task is, "A contributor opened a PR. What should we do?"
3. Use `repo-operations` to determine whether checks ran, what failed, and whether the pipeline can be trusted.
4. Use `quality-contracts` to determine the smallest authoritative proof.
5. Use `security-audit` when auth, env, secrets, or sensitive API behavior make maintainer patching risky.
6. Use `frontend`, `frontend-design-system`, `backend`, or `backend-api-contracts` when a PR is directionally correct and needs a bounded maintainer patch.

## Wave 2

Deferred skills for a later rollout include:

1. `frontend-architecture`
2. `frontend-surface-placement`
3. `backend-runtime-governance`
4. `codex-skill-authoring`
5. mobile and MCP-specific skills
