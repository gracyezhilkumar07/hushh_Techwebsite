# BuildingWithHushh: The Genetic Evolutionary System

> **Master Document - Single Source of Truth**
> Last Updated: January 9, 2026

---

## 🎯 Project Vision

BuildingWithHushh is a **Genetic Evolutionary AI Code Generator** that goes beyond simple chatbots. It spawns multiple design variations in parallel, uses Vision AI to judge them, and evolves the best solution through natural selection.

**Differentiators from Lovable.dev:**
1. **Genetic Evolution** - Not one answer, but a population that breeds
2. **Vision AI Judge** - Automated quality control via screenshots
3. **Spatial Canvas** - Figma-like infinite workspace, not chat
4. **Predictive Skeletons** - Perceived instant response

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js + React Flow)                   │
│                    Route: /buildingwithhushh                         │
├─────────────────────────────────────────────────────────────────────┤
│  • Evolutionary Canvas (React Flow Pro)                              │
│  • Genetic Selector (Gene Pool)                                      │
│  • DNA Sidebar (Lineage Tree)                                        │
│  • Command Bar (Cmd+K)                                               │
│  • Sandpack Live Preview                                             │
└───────────────────────────────┬─────────────────────────────────────┘
                                │ SSE / Supabase Realtime
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    BACKEND (Cloud Run - GCP)                         │
│                    FastAPI + LangGraph                               │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐     ┌─────────────────────────────────────┐   │
│  │ Claude 3.5      │     │        GENETIC ENGINE               │   │
│  │ Sonnet          │     │  ┌───────┐ ┌───────┐ ┌───────┐     │   │
│  │ (Vertex AI)     │────▶│  │Var A  │ │Var B  │ │Var C  │     │   │
│  └─────────────────┘     │  └───┬───┘ └───┬───┘ └───┬───┘     │   │
│                          │      │         │         │          │   │
│  ┌─────────────────┐     │      ▼         ▼         ▼          │   │
│  │ Gemini 1.5 Pro  │◀────│  ┌─────────────────────────────┐   │   │
│  │ Vision          │     │  │  CLOUD RUN JOBS (Sandbox)   │   │   │
│  │ (Vertex AI)     │     │  │  - Compile code             │   │   │
│  └────────┬────────┘     │  │  - Take screenshots         │   │   │
│           │              │  │  - Return build status      │   │   │
│           │ Scores       │  └─────────────────────────────┘   │   │
│           ▼              └─────────────────────────────────────┘   │
│  ┌─────────────────┐                                                │
│  │ SELECT WINNER   │                                                │
│  └─────────────────┘                                                │
└───────────────────────────────┬─────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    SUPABASE (Database + Storage)                     │
├─────────────────────────────────────────────────────────────────────┤
│  • bwh_projects           • bwh_generations (lineage tree)          │
│  • bwh_code_snapshots     • bwh_screenshots (Storage bucket)        │
│  • Realtime subscriptions for live UI updates                        │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 🔧 Infrastructure Map (GCP + Supabase Only)

| Component | Service | Provider | Status |
|-----------|---------|----------|--------|
| **LLM Brain** | Claude 3.5 Sonnet | GCP Vertex AI | ⏳ Pending |
| **Vision Judge** | Gemini 1.5 Pro | GCP Vertex AI | ⏳ Pending |
| **GPU Cluster** | A3 H100s (optional) | GCP Compute | ⏳ Pending |
| **Code Sandbox** | Cloud Run Jobs | GCP | ⏳ Pending |
| **Backend API** | Cloud Run | GCP | ⏳ Pending |
| **Artifact Registry** | Docker Images | GCP | ⏳ Pending |
| **Secret Manager** | API Keys | GCP | ⏳ Pending |
| **Database** | PostgreSQL | Supabase Pro | ✅ Existing |
| **Realtime** | WebSocket | Supabase | ✅ Existing |
| **Auth** | OAuth | Supabase | ✅ Existing |
| **Storage** | Screenshots | Supabase | ⏳ Pending |
| **Edge Functions** | Lightweight tasks | Supabase | ⏳ Pending |

---

## 📂 Project Structure

### Backend (bwh-genetic-agent/)
```
bwh-genetic-agent/
├── Dockerfile
├── requirements.txt
├── main.py                    # FastAPI entry
├── agents/
│   ├── router.py              # Fast classifier (Haiku)
│   ├── architect.py           # Creates PLAN.md
│   ├── coder.py               # Claude Sonnet for each file
│   ├── reviewer.py            # Checks imports/syntax
│   └── fixer.py               # Rewrites broken code
├── genetic/
│   ├── population.py          # Spawns 4 variations
│   ├── fitness.py             # Vision AI scoring
│   └── selection.py           # Crossover & breeding
├── sandbox/
│   └── cloud_run_executor.py  # Cloud Run Jobs sandbox
├── render/
│   └── playwright_renderer.py # Headless screenshots
└── prompts/
    └── system_prompts.py
```

### Frontend (src/buildingwithhushh/)
```
src/buildingwithhushh/
├── core/
│   ├── constants.ts           # ✅ Created
│   └── types.ts               # ✅ Created
├── hooks/
│   ├── useBWHAuth.ts          # ✅ Created
│   ├── useGeneticStream.ts    # ⏳ Pending
│   └── useEvolutionaryState.ts # ⏳ Pending
├── services/
│   └── trackEvent.ts          # ✅ Created
├── presentation/
│   ├── pages/
│   │   ├── LandingPage.tsx    # ✅ Created
│   │   ├── DashboardPage.tsx  # ✅ Created
│   │   └── CanvasPage.tsx     # ⏳ Pending
│   └── components/
│       ├── EvolutionaryCanvas.tsx  # ⏳ Pending
│       ├── GeneticSelector.tsx     # ⏳ Pending
│       ├── DNASidebar.tsx          # ⏳ Pending
│       ├── CommandBar.tsx          # ⏳ Pending
│       └── LivePreview.tsx         # ⏳ Pending
└── pages/
    └── index.tsx              # ✅ Created
```

---

## 🗄️ Database Schema

### Existing Tables (from initial setup)
- `bwh_events` ✅
- `bwh_users` ✅
- `bwh_user_credits` ✅
- `bwh_projects` ✅
- `bwh_generations` ✅

### New Tables Needed
```sql
-- Genetic lineage tracking
CREATE TABLE bwh_genetic_generations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES bwh_projects(id),
  parent_id UUID REFERENCES bwh_genetic_generations(id),
  variant_style TEXT, -- 'minimalist', 'cyberpunk', etc.
  code_snapshot JSONB,
  fitness_score FLOAT,
  vision_feedback TEXT,
  is_selected BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Code snapshots for versioning
CREATE TABLE bwh_code_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  generation_id UUID REFERENCES bwh_genetic_generations(id),
  file_path TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 📋 Implementation Phases

### Phase 0: Documentation ✅ IN PROGRESS
- [x] Create BWH_GENETIC_SYSTEM.md
- [ ] Create BWH_INFRASTRUCTURE_MAP.md

### Phase 1: GCP Infrastructure
- [ ] Verify GCP CLI authentication
- [ ] Enable Vertex AI API
- [ ] Enable Claude 3.5 Sonnet in Model Garden
- [ ] Enable Gemini 1.5 Pro in Vertex AI
- [ ] Configure service account

### Phase 2: Cloud Run Sandbox
- [ ] Create Dockerfile for sandbox
- [ ] Push to Artifact Registry
- [ ] Create Cloud Run Job
- [ ] Implement Playwright screenshots

### Phase 3: LangGraph Backend
- [ ] Create FastAPI project structure
- [ ] Implement Router agent
- [ ] Implement Architect agent
- [ ] Implement Coder agent
- [ ] Implement Genetic population
- [ ] Integrate Vision judging

### Phase 4: Supabase Extension
- [ ] Create genetic_generations table
- [ ] Create code_snapshots table
- [ ] Create Storage bucket
- [ ] Set up Realtime

### Phase 5: Frontend Canvas
- [ ] Install React Flow Pro
- [ ] Create EvolutionaryCanvas
- [ ] Create GeneticSelector
- [ ] Create DNASidebar
- [ ] Create CommandBar
- [ ] Integrate Sandpack

### Phase 6: Testing
- [ ] End-to-end flow
- [ ] Performance optimization

---

## 💰 Cost Estimates (Monthly)

| Component | Estimated Cost |
|-----------|---------------|
| Claude 3.5 Sonnet (Vertex AI) | $2,000-5,000 |
| Gemini 1.5 Pro Vision | $500-1,000 |
| Cloud Run (Backend) | $200-500 |
| Cloud Run Jobs (Sandbox) | $100-300 |
| Supabase Pro | $25 |
| **Total** | **$2,825-6,825/mo** |

---

## 🔑 Credentials Required

| Service | Secret Name | Location |
|---------|------------|----------|
| Vertex AI | Service Account JSON | GCP Secret Manager |
| Supabase | SUPABASE_URL | .env.local |
| Supabase | SUPABASE_ANON_KEY | .env.local |
| Supabase | SUPABASE_SERVICE_KEY | GCP Secret Manager |

---

## 📝 Notes

- All services use **GCP + Supabase only** (no external third-party)
- Authentication reuses existing `googleSignIn.ts` and `appleSignIn.ts`
- Route: `/buildingwithhushh` (main hushh navbar/footer hidden)
- Branding: Purple (#8B5CF6) + Cyan (#06B6D4)

---

*This document is the single source of truth for the BuildingWithHushh project.*
