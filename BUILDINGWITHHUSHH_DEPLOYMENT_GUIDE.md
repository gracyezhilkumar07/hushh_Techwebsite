# BuildingWithHushh Deployment Guide

## Overview

BuildingWithHushh is a separate AI website builder product (similar to Lovable.dev) that is completely isolated from the main Hushh.ai website, with its own branding, database tables, and UI - while **reusing existing authentication services**.

**Access URL:** `https://hushh.ai/buildingwithhushh`

## Architecture

### Module Structure
```
src/buildingwithhushh/
├── core/
│   ├── constants.ts      # Product branding, colors, routes, event types
│   └── types.ts          # TypeScript interfaces
├── hooks/
│   └── useBWHAuth.ts     # Auth hook (reuses googleSignIn/appleSignIn services)
├── services/
│   └── trackEvent.ts     # Event tracking to bwh_events table
├── presentation/
│   └── pages/
│       ├── LandingPage.tsx   # Landing with sign-in buttons
│       ├── DashboardPage.tsx # User dashboard after login
│       └── index.ts          # Exports
└── pages/
    └── index.tsx         # Main entry with internal Routes
```

### Key Design Principles

1. **Authentication Reuse**: Uses existing `src/services/authentication/googleSignIn.ts` and `appleSignIn.ts` - NO code duplication
2. **Data Isolation**: All data stored in `bwh_*` prefixed tables in Supabase
3. **UI Isolation**: Navbar/Footer hidden for `/buildingwithhushh/*` routes
4. **Clean Architecture**: Follows same pattern as `hushh-ai` module

## Database Tables

Migration: `supabase/migrations/20260109000000_create_bwh_tables.sql`

| Table | Purpose |
|-------|---------|
| `bwh_users` | BuildingWithHushh user profiles |
| `bwh_projects` | User's website projects |
| `bwh_events` | Analytics & event tracking |
| `bwh_subscriptions` | Subscription/billing data |
| `bwh_templates` | Website templates |

### RLS Policies

- All tables have Row Level Security enabled
- Users can only access their own data
- Helper functions: `bwh_track_event()`, `bwh_get_user_stats()`

## Branding

| Element | Value |
|---------|-------|
| Primary Color | Purple `#8B5CF6` |
| Secondary Color | Cyan `#06B6D4` |
| Product Name | "BuildingWithHushh" |
| Tagline | "Build beautiful websites with AI" |

## Deployment Steps

### 1. Run Database Migration
```bash
supabase db push
# Or via dashboard: Run migration 20260109000000_create_bwh_tables.sql
```

### 2. Verify App.tsx Integration
The following changes were made to `src/App.tsx`:
- Import: `import BuildingWithHushhApp from './buildingwithhushh/pages';`
- Route: `<Route path='/buildingwithhushh/*' element={<BuildingWithHushhApp />} />`
- `ContentWrapper`: Skip margin for `/buildingwithhushh` routes
- `useLayoutVisibility`: Hide navbar/footer for `/buildingwithhushh` routes

### 3. Deploy
```bash
npm run build
# Deploy to Vercel or preferred hosting
```

## Testing

1. Visit `http://localhost:5173/buildingwithhushh`
2. Should see purple/cyan themed landing page
3. Click "Continue with Google" or "Continue with Apple"
4. After auth, should redirect back to `/buildingwithhushh/dashboard`
5. Verify navbar/footer are hidden

## Event Tracking

Track events from anywhere in the BWH module:

```typescript
import { trackEvent } from '../services/trackEvent';

// Track a page view
trackEvent('page_view', { page: '/dashboard' });

// Track project creation
trackEvent('project_create', { projectName: 'My Site' });
```

## Future Enhancements

- [ ] AI website generation UI
- [ ] Template selection
- [ ] Live preview/editing
- [ ] Export to code
- [ ] Separate Capacitor mobile app configuration
- [ ] Rename route to `/buildingwithus` when ready for launch

## Notes

- The existing HushhAIPage has a pre-existing TypeScript error (malformed code) that is unrelated to this implementation
- The BuildingWithHushh module is fully functional and isolated
