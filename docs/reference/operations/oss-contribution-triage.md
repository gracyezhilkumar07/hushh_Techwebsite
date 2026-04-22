# OSS Contribution Triage

This playbook defines how maintainers should review open-source pull requests after the agent and CI lanes run.

## Inputs to read before deciding

1. PR title and description
2. changed files and affected surface
3. `PR Agent` findings
4. `PR Validation` status
5. whether the PR comes from a fork and whether full checks actually ran

## Maintainer decision flow

1. Confirm the owning surface with `repo-context` if the domain is unclear.
2. Ask `repo-operations` whether the PR-check surface is complete and trustworthy.
3. Ask `quality-contracts` which proof is authoritative for the changed behavior.
4. Ask `security-audit` whether auth, env, secret, or deployment risk makes maintainer patching unsafe.
5. Pick one bucket and document the reason:
   - `Merge`
   - `Patch-and-merge`
   - `Request changes`
   - `Discard/close`

## When maintainer patching is allowed

Maintainer patching is allowed only when:

1. the PR is directionally correct
2. the fix is small and local
3. the fix does not change author intent
4. the required checks can be rerun afterward

## When maintainer patching is not allowed

Do not patch-and-merge when the PR touches:

1. auth/session correctness
2. env or secret wiring
3. deploy or CI governance
4. public API contract behavior
5. broad mixed-scope logic that needs the contributor to rework intent
