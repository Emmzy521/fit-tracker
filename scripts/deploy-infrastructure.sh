#!/bin/bash

# Infrastructure Deployment Script
set -e

echo "🚀 Starting Infrastructure Deployment..."

# Configuration
ENVIRONMENT=${1:-dev}
PROJECT_ID="emmanuel-s-app"
REGION="us-central1"
TERRAFORM_DIR="infrastructure"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    # Check if gcloud is installed
    if ! command -v gcloud &> /dev/null; then
        log_error "gcloud CLI is not installed. Please install it first."
        exit 1
    fi
    
    # Check if terraform is installed
    if ! command -v terraform &> /dev/null; then
        log_error "Terraform is not installed. Please install it first."
        exit 1
    fi
    
    # Check if firebase CLI is installed
    if ! command -v firebase &> /dev/null; then
        log_error "Firebase CLI is not installed. Please install it first."
        exit 1
    fi
    
    # Check if vercel CLI is installed
    if ! command -v vercel &> /dev/null; then
        log_error "Vercel CLI is not installed. Please install it first."
        exit 1
    fi
    
    log_success "All prerequisites are installed"
}

# Authenticate with Google Cloud
authenticate_gcp() {
    log_info "Authenticating with Google Cloud..."
    
    # Set project
    gcloud config set project $PROJECT_ID
    
    # Enable required APIs
    gcloud services enable firebase.googleapis.com
    gcloud services enable firestore.googleapis.com
    gcloud services enable firebasehosting.googleapis.com
    gcloud services enable cloudfunctions.googleapis.com
    gcloud services enable cloudbuild.googleapis.com
    gcloud services enable run.googleapis.com
    gcloud services enable redis.googleapis.com
    gcloud services enable monitoring.googleapis.com
    gcloud services enable logging.googleapis.com
    
    log_success "Google Cloud authentication completed"
}

# Initialize Terraform
init_terraform() {
    log_info "Initializing Terraform..."
    
    cd $TERRAFORM_DIR
    
    # Initialize Terraform
    terraform init
    
    # Create workspace if it doesn't exist
    terraform workspace select $ENVIRONMENT 2>/dev/null || terraform workspace new $ENVIRONMENT
    
    log_success "Terraform initialized for environment: $ENVIRONMENT"
}

# Deploy infrastructure with Terraform
deploy_infrastructure() {
    log_info "Deploying infrastructure with Terraform..."
    
    cd $TERRAFORM_DIR
    
    # Plan deployment
    terraform plan -var="environment=$ENVIRONMENT" -var="project_id=$PROJECT_ID" -var="region=$REGION"
    
    # Apply deployment
    terraform apply -var="environment=$ENVIRONMENT" -var="project_id=$PROJECT_ID" -var="region=$REGION" -auto-approve
    
    # Get outputs
    REDIS_HOST=$(terraform output -raw redis_host)
    REDIS_PORT=$(terraform output -raw redis_port)
    CLOUD_FUNCTION_URL=$(terraform output -raw cloud_function_url)
    FIREBASE_HOSTING_URL=$(terraform output -raw firebase_hosting_url)
    
    log_success "Infrastructure deployed successfully"
    log_info "Redis Host: $REDIS_HOST"
    log_info "Redis Port: $REDIS_PORT"
    log_info "Cloud Function URL: $CLOUD_FUNCTION_URL"
    log_info "Firebase Hosting URL: $FIREBASE_HOSTING_URL"
}

# Deploy Firebase Functions
deploy_firebase_functions() {
    log_info "Deploying Firebase Functions..."
    
    cd packages/api
    
    # Build the functions
    pnpm build
    
    # Deploy to Firebase
    firebase deploy --only functions --project $PROJECT_ID
    
    log_success "Firebase Functions deployed"
}

# Deploy Firebase Hosting
deploy_firebase_hosting() {
    log_info "Deploying Firebase Hosting..."
    
    cd apps/web
    
    # Build the web app
    pnpm build
    
    # Deploy to Firebase Hosting
    firebase deploy --only hosting --project $PROJECT_ID
    
    log_success "Firebase Hosting deployed"
}

# Deploy to Vercel
deploy_vercel() {
    log_info "Deploying to Vercel..."
    
    cd apps/web
    
    # Deploy to Vercel
    vercel --prod --confirm
    
    log_success "Vercel deployment completed"
}

# Set up monitoring
setup_monitoring() {
    log_info "Setting up monitoring..."
    
    # Create monitoring dashboard
    gcloud monitoring dashboards create --config-from-file=infrastructure/monitoring-dashboard.json
    
    # Set up alerting policies
    gcloud alpha monitoring policies create --policy-from-file=infrastructure/alert-policies.yaml
    
    log_success "Monitoring setup completed"
}

# Set up cost monitoring
setup_cost_monitoring() {
    log_info "Setting up cost monitoring..."
    
    # Create billing budget
    gcloud billing budgets create \
        --billing-account=$(gcloud billing accounts list --format="value(name)" --limit=1) \
        --display-name="FitTracker Monthly Budget" \
        --budget-amount=500USD \
        --threshold-rule=percent=50 \
        --threshold-rule=percent=80 \
        --threshold-rule=percent=100
    
    log_success "Cost monitoring setup completed"
}

# Run health checks
run_health_checks() {
    log_info "Running health checks..."
    
    # Wait for services to be ready
    sleep 30
    
    # Check Cloud Function health
    if curl -f "$CLOUD_FUNCTION_URL/health" > /dev/null 2>&1; then
        log_success "Cloud Function health check passed"
    else
        log_warning "Cloud Function health check failed"
    fi
    
    # Check Firebase Hosting health
    if curl -f "$FIREBASE_HOSTING_URL" > /dev/null 2>&1; then
        log_success "Firebase Hosting health check passed"
    else
        log_warning "Firebase Hosting health check failed"
    fi
    
    # Check Redis health
    if redis-cli -h "$REDIS_HOST" -p "$REDIS_PORT" ping > /dev/null 2>&1; then
        log_success "Redis health check passed"
    else
        log_warning "Redis health check failed"
    fi
}

# Main deployment function
main() {
    log_info "Starting deployment for environment: $ENVIRONMENT"
    
    check_prerequisites
    authenticate_gcp
    init_terraform
    deploy_infrastructure
    deploy_firebase_functions
    deploy_firebase_hosting
    deploy_vercel
    setup_monitoring
    setup_cost_monitoring
    run_health_checks
    
    log_success "🎉 Deployment completed successfully!"
    log_info "Environment: $ENVIRONMENT"
    log_info "Project ID: $PROJECT_ID"
    log_info "Region: $REGION"
    log_info "Cloud Function URL: $CLOUD_FUNCTION_URL"
    log_info "Firebase Hosting URL: $FIREBASE_HOSTING_URL"
}

# Run main function
main "$@"
