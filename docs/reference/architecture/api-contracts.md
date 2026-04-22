# API Contracts

This document maps the current Hushhtech API contract surfaces that matter during OSS contribution triage.

## Main API surfaces

### Public and page-facing routes

1. `api/public-investor-profile.js`
2. `api/google-wallet-pass.js`
3. `api/wallet-pass.js`
4. `api/delete-account.js`
5. `api/career-application.js`

### Metrics and analytics routes

1. `api/metrics/summary.js`
2. `api/metrics/send-report.js`
3. `api/analytics/realtime.js`

### Shared runtime helpers

1. `api/shared/walletPassModel.js`
2. `api/metrics/service.js`
3. `server.js`

## Contract rules

1. Treat any browser page and its backing API route as one behavior contract.
2. If a PR changes request shape, response shape, env assumptions, or error behavior, it is an API contract change.
3. `backend-api-contracts` should own the routing decision for small contract corrections during patch-and-merge review.
4. `security-audit` must be consulted if the route change touches auth, secrets, privileged data, or fail-closed behavior.
