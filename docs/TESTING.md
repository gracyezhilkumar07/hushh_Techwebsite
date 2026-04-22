\# Testing Guide



\## Running Tests



```bash

npm run test

```



\## Test Results Overview



\- 48 test files | 277 tests pass in CI

\- 2 test files skipped in CI (require credentials)

\- 42 individual tests skipped (require live API keys)



\## Why Some Tests Are Skipped



\### 1. Plaid Sandbox Tests

\*\*File:\*\* `tests/plaidSandboxLive.test.ts`



Requires real Plaid API credentials. Set these to run locally:

```bash

PLAID\_CLIENT\_ID=your\_client\_id

PLAID\_SECRET=your\_secret

```



\### 2. Supabase Integration Tests

\*\*Files:\*\* `tests/coinsCreditNotification.test.ts`,

`tests/coinsDeductionNotification.test.ts`,

`tests/nwsScoreNotification.test.ts`,

`tests/ndaNotification.test.ts`



Requires Supabase service role key:

```bash

VITE\_SUPABASE\_URL=your\_supabase\_url

SUPABASE\_SERVICE\_ROLE\_KEY=your\_service\_role\_key

```



\### 3. Deprecated Tests

\*\*File:\*\* `tests/step4LocationLogic.test.ts`



Intentionally deprecated. Coverage moved to

`tests/step6LocationFlow.test.ts` after step-3 refactor.



\## Environment Variables



Copy `.env.local.example` to `.env.local` and fill in values:

```bash

cp .env.local.example .env.local

```



\## CI Behaviour

All tests without credentials are automatically skipped

in CI to avoid failures. This is intentional and correct.

