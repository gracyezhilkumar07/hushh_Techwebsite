# BuildingWithHushh Genetic Agent - Deployment Guide

## Overview

The BWH Genetic Agent is a **Lovable.dev-style AI code generator** that uses genetic evolution to create optimal web applications. It runs on **GCP + Supabase** with no external dependencies.

### Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    Frontend (React + Vite)                       │
│                 /buildingwithhushh route                         │
├─────────────────────────────────────────────────────────────────┤
│                    Cloud Run (FastAPI)                          │
│                    bwh-genetic-agent                             │
├───────────┬───────────┬───────────┬───────────┬─────────────────┤
│  Router   │ Architect │   Coder   │ Reviewer  │     Fixer       │
│  Agent    │   Agent   │   Agent   │   Agent   │     Agent       │
├───────────┴───────────┴───────────┴───────────┴─────────────────┤
│                    LangGraph Orchestration                       │
├─────────────────────────────────────────────────────────────────┤
│  Population  │   Fitness    │   Selector    │    Sandbox        │
│   Spawner    │  Evaluator   │               │   Executor        │
├──────────────┴──────────────┴───────────────┴───────────────────┤
│           Vertex AI (Claude 3.5 Sonnet + Gemini 1.5 Pro)        │
├─────────────────────────────────────────────────────────────────┤
│                      Supabase (Database)                        │
└─────────────────────────────────────────────────────────────────┘
```

## Prerequisites

1. **GCP Project**: `hushone-app` with APIs enabled:
   - Vertex AI API
   - Cloud Run API
   - Artifact Registry API
   - Cloud Storage API

2. **Supabase**: Existing project with BWH tables (run migration `20260109000000_create_bwh_tables.sql`)

3. **Local Tools**:
   - Docker
   - gcloud CLI (authenticated)
   - Python 3.11+

## Step 1: Enable GCP APIs

```bash
gcloud config set project hushone-app

gcloud services enable \
  aiplatform.googleapis.com \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  storage.googleapis.com \
  cloudbuild.googleapis.com
```

## Step 2: Create Artifact Registry

```bash
gcloud artifacts repositories create bwh-genetic-agent \
  --repository-format=docker \
  --location=us-central1 \
  --description="BWH Genetic Agent Docker images"
```

## Step 3: Create Cloud Storage Bucket

```bash
gsutil mb -l us-central1 gs://bwh-sandbox-files
gsutil lifecycle set lifecycle.json gs://bwh-sandbox-files
```

Create `lifecycle.json`:
```json
{
  "rule": [
    {
      "action": {"type": "Delete"},
      "condition": {"age": 1}
    }
  ]
}
```

## Step 4: Build and Push Docker Image

```bash
cd bwh-genetic-agent

# Configure Docker for GCR
gcloud auth configure-docker us-central1-docker.pkg.dev

# Build image
docker build -t us-central1-docker.pkg.dev/hushone-app/bwh-genetic-agent/agent:latest .

# Push to Artifact Registry
docker push us-central1-docker.pkg.dev/hushone-app/bwh-genetic-agent/agent:latest
```

## Step 5: Deploy to Cloud Run

```bash
gcloud run deploy bwh-genetic-agent \
  --image=us-central1-docker.pkg.dev/hushone-app/bwh-genetic-agent/agent:latest \
  --platform=managed \
  --region=us-central1 \
  --memory=4Gi \
  --cpu=2 \
  --timeout=300 \
  --concurrency=10 \
  --min-instances=0 \
  --max-instances=5 \
  --allow-unauthenticated \
  --set-env-vars="GCP_PROJECT_ID=hushone-app,VERTEX_AI_LOCATION=us-central1,GCS_BUCKET_NAME=bwh-sandbox-files"
```

## Step 6: Set Environment Variables

```bash
gcloud run services update bwh-genetic-agent \
  --region=us-central1 \
  --set-env-vars="
SUPABASE_URL=https://your-project.supabase.co,
SUPABASE_ANON_KEY=your-anon-key,
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key,
CLAUDE_MODEL=claude-3-5-sonnet@20240620,
GEMINI_MODEL=gemini-1.5-pro,
POPULATION_SIZE=4,
MAX_GENERATIONS=3,
FITNESS_THRESHOLD=0.85
"
```

## Step 7: Update Frontend Environment

Add to `.env.local`:
```
VITE_BWH_API_URL=https://bwh-genetic-agent-xxxxx-uc.a.run.app
```

## Testing

### Health Check
```bash
curl https://bwh-genetic-agent-xxxxx-uc.a.run.app/health
```

### Generate Project
```bash
curl -X POST https://bwh-genetic-agent-xxxxx-uc.a.run.app/api/v1/generate \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Create a beautiful landing page for a SaaS product", "user_id": "test-user"}'
```

## Monitoring

View logs:
```bash
gcloud run logs read bwh-genetic-agent --region=us-central1 --limit=100
```

## Cost Optimization

1. **Min instances = 0**: Service scales to zero when not in use
2. **Concurrency = 10**: Multiple requests per instance
3. **Memory = 4Gi**: Required for Playwright browser
4. **Timeout = 300s**: Allow for genetic evolution cycles

## Troubleshooting

### Playwright Issues
If screenshots fail, ensure the Docker image has all browser dependencies. The Dockerfile includes them.

### Vertex AI Auth
Cloud Run uses default service account. Grant Vertex AI User role:
```bash
gcloud projects add-iam-policy-binding hushone-app \
  --member="serviceAccount:PROJECT_NUMBER-compute@developer.gserviceaccount.com" \
  --role="roles/aiplatform.user"
```

### Memory Issues
If OOM errors occur, increase memory to 8Gi:
```bash
gcloud run services update bwh-genetic-agent --memory=8Gi --region=us-central1
```
