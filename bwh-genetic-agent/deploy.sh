#!/bin/bash
# BuildingWithHushh Genetic Agent - Deployment Script
# Usage: ./deploy.sh [build|push|deploy|all]

set -e

# Configuration
PROJECT_ID="hushone-app"
REGION="us-central1"
SERVICE_NAME="bwh-genetic-agent"
IMAGE_NAME="us-central1-docker.pkg.dev/${PROJECT_ID}/bwh-genetic-agent/agent"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check prerequisites
check_prereqs() {
    log_info "Checking prerequisites..."
    
    if ! command -v gcloud &> /dev/null; then
        log_error "gcloud CLI not found. Please install Google Cloud SDK."
        exit 1
    fi
    
    if ! command -v docker &> /dev/null; then
        log_error "Docker not found. Please install Docker."
        exit 1
    fi
    
    log_info "Prerequisites OK"
}

# Build Docker image
build_image() {
    log_info "Building Docker image..."
    docker build -t ${IMAGE_NAME}:latest .
    log_info "Build complete: ${IMAGE_NAME}:latest"
}

# Push to Artifact Registry
push_image() {
    log_info "Configuring Docker for Artifact Registry..."
    gcloud auth configure-docker us-central1-docker.pkg.dev --quiet
    
    log_info "Pushing image to Artifact Registry..."
    docker push ${IMAGE_NAME}:latest
    log_info "Push complete"
}

# Deploy to Cloud Run
deploy_service() {
    log_info "Deploying to Cloud Run..."
    
    gcloud run deploy ${SERVICE_NAME} \
        --image=${IMAGE_NAME}:latest \
        --platform=managed \
        --region=${REGION} \
        --memory=4Gi \
        --cpu=2 \
        --timeout=300 \
        --concurrency=10 \
        --min-instances=0 \
        --max-instances=5 \
        --allow-unauthenticated \
        --set-env-vars="GCP_PROJECT_ID=${PROJECT_ID},VERTEX_AI_LOCATION=${REGION},GCS_BUCKET_NAME=bwh-sandbox-files"
    
    # Get service URL
    SERVICE_URL=$(gcloud run services describe ${SERVICE_NAME} --region=${REGION} --format='value(status.url)')
    log_info "Deployment complete!"
    log_info "Service URL: ${SERVICE_URL}"
    
    # Health check
    log_info "Running health check..."
    if curl -s "${SERVICE_URL}/health" | grep -q "healthy"; then
        log_info "Health check passed!"
    else
        log_warn "Health check may have failed. Please verify manually."
    fi
}

# Main
main() {
    check_prereqs
    
    case "${1:-all}" in
        build)
            build_image
            ;;
        push)
            push_image
            ;;
        deploy)
            deploy_service
            ;;
        all)
            build_image
            push_image
            deploy_service
            ;;
        *)
            echo "Usage: $0 [build|push|deploy|all]"
            exit 1
            ;;
    esac
}

main "$@"
