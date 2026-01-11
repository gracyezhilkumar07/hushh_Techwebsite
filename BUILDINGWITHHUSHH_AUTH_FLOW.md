# BuildingWithHushh - Authentication Flow Documentation

## Overview

BuildingWithHushh (BWH) is a separate product that **REUSES** the existing authentication services from hushh.ai. No code duplication - same OAuth flow, same Supabase auth, but with product-specific redirect handling.

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           BuildingWithHushh Auth Flow                            │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│   ┌──────────────────┐         ┌────────────────────────┐                       │
│   │  BWH Landing Page │         │  EXISTING AUTH SERVICE │                       │
│   │  /buildingwithhushh│  ──→   │  googleSignIn.ts       │                       │
│   │                    │         │  appleSignIn.ts        │                       │
│   └──────────────────┘         └────────────────────────┘                       │
│            │                              │                                      │
│            │                              ▼                                      │
│            │                   ┌────────────────────────┐                       │
│            │                   │   Supabase OAuth       │                       │
│            │                   │   (Google/Apple)       │                       │
│            │                   └────────────────────────┘                       │
│            │                              │                                      │
│            │                              ▼                                      │
│            │                   ┌────────────────────────┐                       │
│            │                   │  /auth/callback        │                       │
│            │                   │  (EXISTING AuthCallback)│                       │
│            │                   │  Reads redirect param   │                       │
│            │                   └────────────────────────┘                       │
│            │                              │                                      │
│            ▼                              ▼                                      │
│   ┌──────────────────┐         ┌────────────────────────┐                       │
│   │  BWH Dashboard    │  ←──   │  Redirect to           │                       │
│   │  /buildingwithhushh│        │  /buildingwithhushh/   │                       │
│   │  /dashboard       │         │  dashboard              │                       │
│   └──────────────────┘         └────────────────────────┘                       │
│                                                                                  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## Step-by-Step Sign-In/Sign-Up Flow

### Step 1: User Visits BWH Landing Page
**URL:** `https://hushh.ai/buildingwithhushh`

- User sees the BWH landing page with purple/cyan branding
- Two sign-in buttons: "Continue with Google" and "Continue with Apple"
- No navbar/footer from main hushh.ai (hidden for BWH routes)

### Step 2: User Clicks "Continue with Google"
**What Happens in Code:**

```typescript
// src/buildingwithhushh/hooks/useBWHAuth.ts

const handleGoogleSignIn = useCallback(async () => {
  setIsLoading(true);
  try {
    // IMPORTANT: Set redirect parameter BEFORE calling googleSignIn
    const currentUrl = new URL(window.location.href);
    currentUrl.searchParams.set('redirect', '/buildingwithhushh/dashboard');
    window.history.replaceState({}, '', currentUrl.toString());
    
    // Now call the EXISTING googleSignIn service (no code duplication!)
    await googleSignIn();
  } catch (error) {
    console.error('BWH Google sign-in error:', error);
  } finally {
    setIsLoading(false);
  }
}, []);
```

### Step 3: Existing googleSignIn.ts Handles OAuth
**File:** `src/services/authentication/googleSignIn.ts`

```typescript
const googleSignIn = async () => {
  // Read the redirect parameter from URL
  const currentUrl = new URL(window.location.href);
  const currentParams = new URLSearchParams(currentUrl.search);
  const redirectPath = currentParams.get('redirect');
  
  let redirectTo = `${window.location.origin}/auth/callback`;
  
  // If redirect param exists, append it to callback URL
  if (redirectPath) {
    redirectTo = `${window.location.origin}/auth/callback?redirect=${encodeURIComponent(redirectPath)}`;
  }
  
  // Call Supabase OAuth
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: redirectTo,
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    },
  });
};
```

### Step 4: Google OAuth Flow
1. User is redirected to Google's OAuth consent screen
2. User grants permission
3. Google redirects back to: `https://hushh.ai/auth/callback?redirect=%2Fbuildingwithhushh%2Fdashboard`

### Step 5: AuthCallback Handles Redirect
**File:** `src/pages/AuthCallback.tsx`

```typescript
const AuthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // Read the redirect parameter
  const customRedirect = searchParams.get('redirect');
  
  const getRedirectDestination = (hasCompletedOnboarding: boolean) => {
    // If we have a custom redirect (from BWH), use it!
    if (customRedirect) {
      return customRedirect;  // Returns: /buildingwithhushh/dashboard
    }
    
    // Default behavior for hushh.ai main product
    return hasCompletedOnboarding ? '/hushh-user-profile' : '/onboarding/step-1';
  };
  
  useEffect(() => {
    // ... session handling code ...
    navigate(getRedirectDestination(hasOnboarding));
  }, []);
};
```

### Step 6: User Lands on BWH Dashboard
**URL:** `https://hushh.ai/buildingwithhushh/dashboard`

- User is now authenticated
- Dashboard shows user info (name, email, avatar)
- Events are tracked to `bwh_events` table

---

## Data Storage

### Same Auth, Different Tables

| Product | Auth Table | User Data Table | Events Table |
|---------|------------|-----------------|--------------|
| hushh.ai | `auth.users` | `onboarding_data` | - |
| BuildingWithHushh | `auth.users` (SAME!) | `bwh_users` | `bwh_events` |

### BWH-Specific Tables

```sql
-- Users table (linked to auth.users)
bwh_users
├── id (references auth.users.id)
├── email
├── full_name
├── avatar_url
├── login_count
├── auth_provider
└── preferences (JSONB)

-- Event tracking
bwh_events
├── id
├── user_id
├── event_type ('page_view', 'button_click', 'sign_in', etc.)
├── event_data (JSONB)
├── page_url
└── session_id

-- User credits/subscription
bwh_user_credits
├── user_id
├── credits_remaining
├── plan ('free', 'pro', 'enterprise')
└── plan_expires_at
```

---

## Key Points to Explain

### 1. NO Code Duplication
- We reuse `googleSignIn.ts` and `appleSignIn.ts` from `src/services/authentication/`
- The existing services already support the `redirect` parameter
- No need to create new OAuth handling code

### 2. Product Separation via Redirect Parameter
- Before calling `googleSignIn()`, we set `?redirect=/buildingwithhushh/dashboard` in URL
- This tells `AuthCallback` where to send the user after authentication
- Clean separation without code changes

### 3. Database Isolation
- Auth is shared (one user account works for all products)
- Product-specific data is stored in separate tables (`bwh_*` prefix)
- RLS policies ensure users only see their own data

### 4. Layout Isolation
- `App.tsx` hides navbar/footer for `/buildingwithhushh/*` routes
- BWH has its own branding (purple/cyan vs. hushh.ai colors)
- Feels like a completely separate product

---

## Testing the Flow

1. Open: `http://localhost:5173/buildingwithhushh`
2. Click "Continue with Google"
3. Complete Google OAuth
4. You should land on: `/buildingwithhushh/dashboard`
5. Check Supabase `bwh_events` table for sign-in event

---

## File Structure

```
src/buildingwithhushh/
├── core/
│   ├── constants.ts     # BWH branding, routes
│   └── types.ts         # TypeScript interfaces
├── hooks/
│   └── useBWHAuth.ts    # Auth hook (REUSES existing services)
├── services/
│   └── trackEvent.ts    # Event tracking to bwh_events
├── presentation/
│   └── pages/
│       ├── LandingPage.tsx
│       └── DashboardPage.tsx
└── pages/
    └── index.tsx        # Main entry with Routes
```

---

## Summary

**The key insight:** We don't duplicate code. The existing authentication services (`googleSignIn.ts`, `appleSignIn.ts`) already support a `redirect` parameter. BWH simply:

1. Sets `redirect=/buildingwithhushh/dashboard` before calling auth
2. Existing `AuthCallback` reads this and redirects appropriately
3. User data is stored in separate `bwh_*` tables
4. Same user account works across all Hushh products

This is exactly how platforms like Google handle multiple products (Gmail, Drive, YouTube) - one account, product-specific data.
