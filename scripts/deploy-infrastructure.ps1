# Infrastructure Deployment Script (PowerShell)
param(
    [string]$Environment = "dev",
    [string]$ProjectId = "emmanuel-s-app",
    [string]$Region = "us-central1"
)

# Configuration
$TERRAFORM_DIR = "infrastructure"

# Functions
function Write-Info {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Blue
}

function Write-Success {
    param([string]$Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

# Check prerequisites
function Test-Prerequisites {
    Write-Info "Checking prerequisites..."
    
    # Check if gcloud is installed
    try {
        $null = gcloud version
    } catch {
        Write-Error "gcloud CLI is not installed. Please install it first."
        exit 1
    }
    
    # Check if terraform is installed
    try {
        $null = terraform version
    } catch {
        Write-Error "Terraform is not installed. Please install it first."
        exit 1
    }
    
    # Check if firebase CLI is installed
    try {
        $null = firebase --version
    } catch {
        Write-Error "Firebase CLI is not installed. Please install it first."
        exit 1
    }
    
    # Check if vercel CLI is installed
    try {
        $null = vercel --version
    } catch {
        Write-Error "Vercel CLI is not installed. Please install it first."
        exit 1
    }
    
    Write-Success "All prerequisites are installed"
}

# Authenticate with Google Cloud
function Initialize-GCP {
    Write-Info "Authenticating with Google Cloud..."
    
    # Set project
    gcloud config set project $ProjectId
    
    # Enable required APIs
    $apis = @(
        "firebase.googleapis.com",
        "firestore.googleapis.com",
        "firebasehosting.googleapis.com",
        "cloudfunctions.googleapis.com",
        "cloudbuild.googleapis.com",
        "run.googleapis.com",
        "redis.googleapis.com",
        "monitoring.googleapis.com",
        "logging.googleapis.com"
    )
    
    foreach ($api in $apis) {
        gcloud services enable $api
    }
    
    Write-Success "Google Cloud authentication completed"
}

# Initialize Terraform
function Initialize-Terraform {
    Write-Info "Initializing Terraform..."
    
    Set-Location $TERRAFORM_DIR
    
    # Initialize Terraform
    terraform init
    
    # Create workspace if it doesn't exist
    try {
        terraform workspace select $Environment
    } catch {
        terraform workspace new $Environment
    }
    
    Write-Success "Terraform initialized for environment: $Environment"
}

# Deploy infrastructure with Terraform
function Deploy-Infrastructure {
    Write-Info "Deploying infrastructure with Terraform..."
    
    Set-Location $TERRAFORM_DIR
    
    # Plan deployment
    terraform plan -var="environment=$Environment" -var="project_id=$ProjectId" -var="region=$Region"
    
    # Apply deployment
    terraform apply -var="environment=$Environment" -var="project_id=$ProjectId" -var="region=$Region" -auto-approve
    
    # Get outputs
    $script:RedisHost = terraform output -raw redis_host
    $script:RedisPort = terraform output -raw redis_port
    $script:CloudFunctionUrl = terraform output -raw cloud_function_url
    $script:FirebaseHostingUrl = terraform output -raw firebase_hosting_url
    
    Write-Success "Infrastructure deployed successfully"
    Write-Info "Redis Host: $RedisHost"
    Write-Info "Redis Port: $RedisPort"
    Write-Info "Cloud Function URL: $CloudFunctionUrl"
    Write-Info "Firebase Hosting URL: $FirebaseHostingUrl"
}

# Deploy Firebase Functions
function Deploy-FirebaseFunctions {
    Write-Info "Deploying Firebase Functions..."
    
    Set-Location packages/api
    
    # Build the functions
    pnpm build
    
    # Deploy to Firebase
    firebase deploy --only functions --project $ProjectId
    
    Write-Success "Firebase Functions deployed"
}

# Deploy Firebase Hosting
function Deploy-FirebaseHosting {
    Write-Info "Deploying Firebase Hosting..."
    
    Set-Location apps/web
    
    # Build the web app
    pnpm build
    
    # Deploy to Firebase Hosting
    firebase deploy --only hosting --project $ProjectId
    
    Write-Success "Firebase Hosting deployed"
}

# Deploy to Vercel
function Deploy-Vercel {
    Write-Info "Deploying to Vercel..."
    
    Set-Location apps/web
    
    # Deploy to Vercel
    vercel --prod --confirm
    
    Write-Success "Vercel deployment completed"
}

# Set up monitoring
function Initialize-Monitoring {
    Write-Info "Setting up monitoring..."
    
    # Create monitoring dashboard
    gcloud monitoring dashboards create --config-from-file=infrastructure/monitoring-dashboard.json
    
    # Set up alerting policies
    gcloud alpha monitoring policies create --policy-from-file=infrastructure/alert-policies.yaml
    
    Write-Success "Monitoring setup completed"
}

# Set up cost monitoring
function Initialize-CostMonitoring {
    Write-Info "Setting up cost monitoring..."
    
    # Create billing budget
    $billingAccount = gcloud billing accounts list --format="value(name)" --limit=1
    gcloud billing budgets create `
        --billing-account=$billingAccount `
        --display-name="FitTracker Monthly Budget" `
        --budget-amount=500USD `
        --threshold-rule=percent=50 `
        --threshold-rule=percent=80 `
        --threshold-rule=percent=100
    
    Write-Success "Cost monitoring setup completed"
}

# Run health checks
function Test-HealthChecks {
    Write-Info "Running health checks..."
    
    # Wait for services to be ready
    Start-Sleep -Seconds 30
    
    # Check Cloud Function health
    try {
        $response = Invoke-WebRequest -Uri "$CloudFunctionUrl/health" -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            Write-Success "Cloud Function health check passed"
        } else {
            Write-Warning "Cloud Function health check failed"
        }
    } catch {
        Write-Warning "Cloud Function health check failed"
    }
    
    # Check Firebase Hosting health
    try {
        $response = Invoke-WebRequest -Uri $FirebaseHostingUrl -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            Write-Success "Firebase Hosting health check passed"
        } else {
            Write-Warning "Firebase Hosting health check failed"
        }
    } catch {
        Write-Warning "Firebase Hosting health check failed"
    }
    
    # Check Redis health (if redis-cli is available)
    try {
        $redisResponse = redis-cli -h $RedisHost -p $RedisPort ping
        if ($redisResponse -eq "PONG") {
            Write-Success "Redis health check passed"
        } else {
            Write-Warning "Redis health check failed"
        }
    } catch {
        Write-Warning "Redis health check failed (redis-cli not available)"
    }
}

# Main deployment function
function Start-Deployment {
    Write-Info "Starting deployment for environment: $Environment"
    
    Test-Prerequisites
    Initialize-GCP
    Initialize-Terraform
    Deploy-Infrastructure
    Deploy-FirebaseFunctions
    Deploy-FirebaseHosting
    Deploy-Vercel
    Initialize-Monitoring
    Initialize-CostMonitoring
    Test-HealthChecks
    
    Write-Success "🎉 Deployment completed successfully!"
    Write-Info "Environment: $Environment"
    Write-Info "Project ID: $ProjectId"
    Write-Info "Region: $Region"
    Write-Info "Cloud Function URL: $CloudFunctionUrl"
    Write-Info "Firebase Hosting URL: $FirebaseHostingUrl"
}

# Run main function
Start-Deployment
