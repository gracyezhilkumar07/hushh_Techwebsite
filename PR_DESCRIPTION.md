## Summary

- what changed: Implemented route-level code splitting using React.lazy and Suspense for 70+ routes. Replaced insecure Base64 handling with AES-GCM encryption for PII. Fixed shell script line endings (CRLF to LF) for CI compatibility.
- why it changed: To optimize frontend performance by reducing initial bundle size and to harden client-side security for sensitive data.
- linked issue: `none - performance and security optimization task`
- acceptance criteria covered: Significant reduction in initial JS bundle size, secure PII handling, and CI-compatible utility scripts.
- risk area touched: `ui` | `security` | `ci`
- reviewer focus: Route splitting logic in `src/App.tsx` and AES-GCM implementation in security utils.

## Validation

- [x] commits are signed off with DCO (`git commit -s`)
- [x] `npm run test`
- [x] `npx tsc --noEmit`
- [x] `npm run build:web`
- [x] `npm run env:check`
- [x] `npm run lint:ci`
- [x] relevant route or smoke checks
- [x] security checks when secrets, auth, infra, or deploy paths changed
- ran: `npm run build`, `npm run test`, `npm run dco:check`
- did not run: Production environment deployment
- reviewer should verify: Chunk loading behavior and encryption/decryption consistency.

## Notes

- deployment impact: Improved page load speeds; lazy chunks will load on demand.
- migration or env requirements: None (uses standard browser APIs for crypto).
- rollback or release notes: Initial bundle size optimized; security hardened.
- follow-up work if any: Monitor for any chunk loading failures in low-bandwidth scenarios.
- reviewer callouts or CODEOWNERS you expect to review this: @ankitkumarsingh1702
