# BuildingWithHushh OAuth Redirect Fix Summary

## Issue
After OAuth sign-in from `/buildingwithhushh`, users were redirected to `/hushh-ai` (main product) instead of staying in `/buildingwithhushh/dashboard`.

## Root Cause
The `useBWHAuth.ts` hook was using `window.history.replaceState()` to set the redirect parameter, but this approach was unreliable because `replaceState()` doesn't update `window.location.search` synchronously before `googleSignIn()` reads it.

## Fix Applied
Modified the auth flow to pass the redirect path directly as a function parameter instead of relying on URL manipulation.

### Files Changed

1. **`src/services/authentication/googleSignIn.ts`**
   - Added optional `redirectPath?: string` parameter
   - Uses provided path directly, falls back to URL params if not provided

2. **`src/services/authentication/appleSignIn.ts`**
   - Added optional `redirectPath?: string` parameter
   - Same logic as googleSignIn

3. **`src/buildingwithhushh/hooks/useBWHAuth.ts`**
   - Removed unreliable `window.history.replaceState()` approach
   - Now passes `BWH_CONSTANTS.ROUTES.DASHBOARD` directly to auth functions

## Code Flow Verification (All Passed ✓)

| Component | Check | Status |
|-----------|-------|--------|
| BWH Constants | DASHBOARD = '/buildingwithhushh/dashboard' | ✓ |
| googleSignIn.ts | Accepts optional redirectPath parameter | ✓ |
| googleSignIn.ts | Appends redirect to callback URL | ✓ |
| appleSignIn.ts | Accepts optional redirectPath parameter | ✓ |
| appleSignIn.ts | Appends redirect to callback URL | ✓ |
| useBWHAuth.ts | Passes DASHBOARD route to googleSignIn | ✓ |
| useBWHAuth.ts | Passes DASHBOARD route to appleSignIn | ✓ |
| AuthCallback.tsx | Extracts 'redirect' from URL params | ✓ |
| AuthCallback.tsx | Uses customRedirect for navigation | ✓ |
| AuthCallback.tsx | Has getRedirectDestination helper | ✓ |

## Expected OAuth Flow (After Fix)

```
1. User clicks 'Continue with Google' on /buildingwithhushh
   └─> useBWHAuth.handleGoogleSignIn() is called

2. handleGoogleSignIn calls googleSignIn('/buildingwithhushh/dashboard')
   └─> googleSignIn builds callback URL:
       http://localhost:5173/auth/callback?redirect=%2Fbuildingwithhushh%2Fdashboard

3. Google OAuth completes, redirects to:
   /auth/callback?redirect=%2Fbuildingwithhushh%2Fdashboard
   └─> AuthCallback.tsx extracts customRedirect = '/buildingwithhushh/dashboard'

4. AuthCallback calls getRedirectDestination() which returns customRedirect
   └─> User is navigated to /buildingwithhushh/dashboard
   └─> User lands on BWH Dashboard (NOT /hushh-ai) ✓
```

## Testing

Run the verification script:
```bash
bash scripts/test-bwh-auth-flow.sh
```

## Note on OAuth Testing
Real OAuth testing requires actual Google/Apple credentials. The code flow has been verified through static analysis. Test with real credentials after deployment.
