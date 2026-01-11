# BuildingWithHushh - Genetic Agent Deployment Guide

## 🚀 Deployment Status: SUCCESS

**Deployed:** January 9, 2026
**Service URL:** https://bwh-genetic-agent-53407187172.us-central1.run.app

## 📋 Service Details

| Property | Value |
|----------|-------|
| Service Name | bwh-genetic-agent |
| GCP Project | hushone-app |
| Region | us-central1 |
| Memory | 4Gi |
| CPU | 2 vCPU |
| Timeout | 600s |
| Concurrency | 10 |
| Min Instances | 0 |
| Max Instances | 5 |

## 🤖 AI Models

| Model | Provider | Purpose |
|-------|----------|---------|
| claude-3-5-sonnet@20241022 | Vertex AI (Anthropic) | Code Generation |
| gemini-1.5-pro-002 | Vertex AI (Google) | Vision Judge |

## 🔌 API Endpoints

### Health Check
```bash
curl https://bwh-genetic-agent-53407187172.us-central1.run.app/health
```

Response:
```json
{
  "status": "healthy",
  "service": "bwh-genetic-agent",
  "gcp_project": "hushone-app",
  "models": {
    "coder": "claude-3-5-sonnet@20241022",
    "vision_judge": "gemini-1.5-pro-002"
  }
}
```

### Generate Website
```
POST /api/v1/generate
```

### Stream Generation Progress
```
GET /api/v1/generate/{id}/stream
```

### Get Generation Status
```
GET /api/v1/generate/{id}
```

### Get Project
```
GET /api/v1/projects/{id}
```

### Iterate on Project
```
POST /api/v1/projects/{id}/iterate
```

## 📁 Backend Files Location

```
bwh-genetic-agent/
├── main.py                 # FastAPI entry point with LangGraph
├── requirements.txt        # Python dependencies
├── Dockerfile              # Multi-stage Docker build
├── .env.example           # Environment variables template
├── agents/
│   ├── router.py          # Intent routing agent
│   ├── architect.py       # Architecture planning agent
│   ├── coder.py           # Code generation agent
│   ├── reviewer.py        # Code review agent
│   └── fixer.py           # Error fixing agent
├── genetic/
│   ├── population.py      # Population spawner
│   ├── fitness.py         # Fitness evaluator (Vision AI)
│   └── selector.py        # Evolutionary selector
├── sandbox/
│   └── executor.py        # Cloud Run sandbox executor
└── render/
    └── screenshot.py      # Playwright screenshot renderer
```

## 🗄️ Database Tables (Supabase)

Run the migration in `supabase/migrations/20260109000000_create_bwh_tables.sql`:

- `bwh_projects` - User projects
- `bwh_generations` - Generation history
- `bwh_files` - Generated files
- `bwh_analytics` - Usage analytics

## 🔧 Redeployment Commands

### Build and Deploy
```bash
cd bwh-genetic-agent

# Build Docker image
gcloud builds submit \
  --tag us-central1-docker.pkg.dev/hushone-app/cloud-run-source-deploy/bwh-genetic-agent:latest \
  --project=hushone-app

# Deploy to Cloud Run
gcloud run deploy bwh-genetic-agent \
  --image=us-central1-docker.pkg.dev/hushone-app/cloud-run-source-deploy/bwh-genetic-agent:latest \
  --platform=managed \
  --region=us-central1 \
  --memory=4Gi \
  --cpu=2 \
  --timeout=600 \
  --concurrency=10 \
  --min-instances=0 \
  --max-instances=5 \
  --allow-unauthenticated \
  --set-env-vars="GCP_PROJECT=hushone-app,GCP_REGION=us-central1" \
  --project=hushone-app
```

## 🎨 Frontend Integration

The frontend constants are configured in:
```
src/buildingwithhushh/core/constants.ts
```

API URL: `https://bwh-genetic-agent-53407187172.us-central1.run.app`

## 📊 Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    BuildingWithHushh                             │
├─────────────────────────────────────────────────────────────────┤
│  Frontend (React)                                                │
│  └── /buildingwithhushh routes                                   │
├─────────────────────────────────────────────────────────────────┤
│  Backend (Cloud Run - Python/FastAPI)                            │
│  ├── LangGraph Orchestrator                                      │
│  ├── Router Agent → Architect Agent → Coder Agent               │
│  ├── Genetic Population Spawner (4 variations)                   │
│  ├── Cloud Run Sandbox Executor                                  │
│  ├── Playwright Screenshot Renderer                              │
│  ├── Gemini Vision Fitness Evaluator                            │
│  └── Evolutionary Selector                                       │
├─────────────────────────────────────────────────────────────────┤
│  Database (Supabase)                                             │
│  └── bwh_* tables (isolated from main hushh.ai)                 │
├─────────────────────────────────────────────────────────────────┤
│  AI Models (Vertex AI)                                           │
│  ├── Claude 3.5 Sonnet (Code Generation)                        │
│  └── Gemini 1.5 Pro (Vision Judging)                            │
└─────────────────────────────────────────────────────────────────┘
```

## ✅ Verified Working

- [x] Cloud Build completed successfully
- [x] Docker image pushed to Artifact Registry
- [x] Cloud Run service deployed
- [x] Health endpoint returns healthy status
- [x] CORS configured for hushh.ai domains
- [x] Frontend constants updated with API URL
