# Terraform configuration for FitTracker infrastructure
terraform {
  required_version = ">= 1.0"
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
    firebase = {
      source  = "hashicorp/firebase"
      version = "~> 1.0"
    }
    vercel = {
      source  = "hashicorp/vercel"
      version = "~> 1.0"
    }
  }
  
  # Remote state backend (uncomment when ready for team collaboration)
  # backend "gcs" {
  #   bucket = "fittracker-terraform-state"
  #   prefix = "terraform/state"
  # }
}

# Configure providers
provider "google" {
  project = var.project_id
  region  = var.region
  zone    = var.zone
}

provider "firebase" {
  project = var.project_id
}

provider "vercel" {
  api_token = var.vercel_api_token
}

# Variables
variable "project_id" {
  description = "GCP Project ID"
  type        = string
  default     = "emmanuel-s-app"
}

variable "region" {
  description = "GCP Region"
  type        = string
  default     = "us-central1"
}

variable "zone" {
  description = "GCP Zone"
  type        = string
  default     = "us-central1-a"
}

variable "vercel_api_token" {
  description = "Vercel API Token"
  type        = string
  sensitive   = true
}

variable "environment" {
  description = "Environment (dev, staging, prod)"
  type        = string
  default     = "dev"
}

variable "domain" {
  description = "Primary domain"
  type        = string
  default     = "fittracker.app"
}

# Enable required APIs
resource "google_project_service" "required_apis" {
  for_each = toset([
    "firebase.googleapis.com",
    "firestore.googleapis.com",
    "firebasehosting.googleapis.com",
    "cloudfunctions.googleapis.com",
    "cloudbuild.googleapis.com",
    "run.googleapis.com",
    "redis.googleapis.com",
    "monitoring.googleapis.com",
    "logging.googleapis.com",
    "cloudresourcemanager.googleapis.com",
    "iam.googleapis.com",
    "serviceusage.googleapis.com",
  ])
  
  service = each.value
  disable_on_destroy = false
}

# Firebase Project
resource "firebase_project" "main" {
  provider = firebase
  project  = var.project_id
  
  depends_on = [google_project_service.required_apis]
}

# Firestore Database
resource "google_firestore_database" "main" {
  project     = var.project_id
  name        = "(default)"
  location_id = var.region
  type        = "FIRESTORE_NATIVE"
  
  depends_on = [google_project_service.required_apis]
}

# Firestore Security Rules
resource "google_firestore_database" "rules" {
  project     = var.project_id
  database    = "(default)"
  rules_file  = "${path.module}/firestore.rules"
  
  depends_on = [google_firestore_database.main]
}

# Firestore Indexes
resource "google_firestore_index" "workouts_user_created" {
  project = var.project_id
  database = "(default)"
  collection = "workouts"
  
  fields {
    field_path = "userId"
    order      = "ASCENDING"
  }
  
  fields {
    field_path = "createdAt"
    order      = "DESCENDING"
  }
}

resource "google_firestore_index" "social_posts_created" {
  project = var.project_id
  database = "(default)"
  collection = "social"
  
  fields {
    field_path = "createdAt"
    order      = "DESCENDING"
  }
  
  fields {
    field_path = "isPublic"
    order      = "ASCENDING"
  }
}

# Redis Instance for Caching and Rate Limiting
resource "google_redis_instance" "cache" {
  name           = "fittracker-cache-${var.environment}"
  tier           = var.environment == "prod" ? "STANDARD_HA" : "BASIC"
  memory_size_gb = var.environment == "prod" ? 4 : 1
  region         = var.region
  
  authorized_network = google_compute_network.main.id
  
  depends_on = [google_project_service.required_apis]
}

# VPC Network
resource "google_compute_network" "main" {
  name                    = "fittracker-network-${var.environment}"
  auto_create_subnetworks = false
  
  depends_on = [google_project_service.required_apis]
}

resource "google_compute_subnetwork" "main" {
  name          = "fittracker-subnet-${var.environment}"
  ip_cidr_range = "10.0.0.0/24"
  region        = var.region
  network       = google_compute_network.main.id
}

# Cloud Functions with Auto-scaling
resource "google_cloudfunctions2_function" "api" {
  name        = "fittracker-api-${var.environment}"
  location    = var.region
  description = "FitTracker API Functions"
  
  build_config {
    runtime     = "nodejs20"
    entry_point = "main"
    source {
      storage_source {
        bucket = google_storage_bucket.functions.name
        object = google_storage_bucket_object.functions.name
      }
    }
  }
  
  service_config {
    max_instance_count    = var.environment == "prod" ? 100 : 10
    min_instance_count    = var.environment == "prod" ? 2 : 1
    available_memory      = "256Mi"
    timeout_seconds       = 60
    cpu                   = 1
    
    environment_variables = {
      NODE_ENV           = var.environment
      REDIS_HOST         = google_redis_instance.cache.host
      REDIS_PORT         = google_redis_instance.cache.port
      FIREBASE_PROJECT_ID = var.project_id
    }
    
    vpc_connector = google_vpc_access_connector.main.name
  }
  
  depends_on = [
    google_project_service.required_apis,
    google_storage_bucket.functions,
    google_vpc_access_connector.main
  ]
}

# VPC Connector for Cloud Functions
resource "google_vpc_access_connector" "main" {
  name          = "fittracker-connector-${var.environment}"
  ip_cidr_range = "10.8.0.0/28"
  network       = google_compute_network.main.name
  region        = var.region
  
  depends_on = [google_project_service.required_apis]
}

# Storage bucket for Cloud Functions
resource "google_storage_bucket" "functions" {
  name     = "${var.project_id}-functions-${var.environment}"
  location = var.region
  
  uniform_bucket_level_access = true
  
  lifecycle_rule {
    condition {
      age = 30
    }
    action {
      type = "Delete"
    }
  }
}

resource "google_storage_bucket_object" "functions" {
  name   = "functions.zip"
  bucket = google_storage_bucket.functions.name
  source = "${path.module}/../packages/api/dist/functions.zip"
}

# Firebase Hosting with CDN
resource "google_firebase_hosting_site" "main" {
  project = var.project_id
  site_id = "fittracker-${var.environment}"
  
  depends_on = [firebase_project.main]
}

# Cloud Run for API (alternative to Cloud Functions)
resource "google_cloud_run_v2_service" "api" {
  name     = "fittracker-api-${var.environment}"
  location = var.region
  
  template {
    scaling {
      min_instance_count = var.environment == "prod" ? 2 : 1
      max_instance_count = var.environment == "prod" ? 100 : 10
    }
    
    containers {
      image = "gcr.io/${var.project_id}/fittracker-api:latest"
      
      resources {
        limits = {
          cpu    = "1000m"
          memory = "512Mi"
        }
      }
      
      env {
        name  = "NODE_ENV"
        value = var.environment
      }
      
      env {
        name  = "REDIS_HOST"
        value = google_redis_instance.cache.host
      }
      
      env {
        name  = "REDIS_PORT"
        value = google_redis_instance.cache.port
      }
    }
    
    vpc_access {
      connector = google_vpc_access_connector.main.name
    }
  }
  
  depends_on = [google_project_service.required_apis]
}

# IAM for Cloud Run
resource "google_cloud_run_service_iam_member" "public" {
  service  = google_cloud_run_v2_service.api.name
  location = google_cloud_run_v2_service.api.location
  role     = "roles/run.invoker"
  member   = "allUsers"
}

# Monitoring and Alerting
resource "google_monitoring_notification_channel" "email" {
  display_name = "Email Notifications"
  type         = "email"
  
  labels = {
    email_address = "admin@fittracker.app"
  }
}

resource "google_monitoring_alert_policy" "high_error_rate" {
  display_name = "High Error Rate"
  combiner     = "OR"
  
  conditions {
    display_name = "Error rate too high"
    
    condition_threshold {
      filter          = "resource.type=\"cloud_function\" AND resource.labels.function_name=\"fittracker-api-${var.environment}\""
      duration        = "300s"
      comparison      = "COMPARISON_GREATER_THAN"
      threshold_value = 0.05
      
      aggregations {
        alignment_period   = "300s"
        per_series_aligner = "ALIGN_RATE"
      }
    }
  }
  
  notification_channels = [google_monitoring_notification_channel.email.name]
  
  alert_strategy {
    auto_close = "1800s"
  }
}

resource "google_monitoring_alert_policy" "high_latency" {
  display_name = "High Latency"
  combiner     = "OR"
  
  conditions {
    display_name = "Latency too high"
    
    condition_threshold {
      filter          = "resource.type=\"cloud_function\" AND resource.labels.function_name=\"fittracker-api-${var.environment}\""
      duration        = "300s"
      comparison      = "COMPARISON_GREATER_THAN"
      threshold_value = 2.0
      
      aggregations {
        alignment_period   = "300s"
        per_series_aligner = "ALIGN_DELTA"
      }
    }
  }
  
  notification_channels = [google_monitoring_notification_channel.email.name]
}

# Cost Monitoring and Budgets
resource "google_billing_budget" "monthly" {
  billing_account = var.billing_account_id
  display_name     = "FitTracker Monthly Budget"
  
  budget_filter {
    projects = ["projects/${var.project_id}"]
  }
  
  amount {
    specified_amount {
      currency_code = "USD"
      units         = var.environment == "prod" ? "500" : "100"
    }
  }
  
  threshold_rules {
    threshold_percent = 0.5
    spend_basis      = "CURRENT_SPEND"
  }
  
  threshold_rules {
    threshold_percent = 0.8
    spend_basis      = "CURRENT_SPEND"
  }
  
  threshold_rules {
    threshold_percent = 1.0
    spend_basis      = "CURRENT_SPEND"
  }
  
  all_updates_rule {
    monitoring_notification_channels = [google_monitoring_notification_channel.email.name]
    disable_default_iam_recipients   = false
  }
}

# Outputs
output "project_id" {
  description = "GCP Project ID"
  value       = var.project_id
}

output "redis_host" {
  description = "Redis instance host"
  value       = google_redis_instance.cache.host
  sensitive   = true
}

output "redis_port" {
  description = "Redis instance port"
  value       = google_redis_instance.cache.port
}

output "firebase_project_id" {
  description = "Firebase Project ID"
  value       = firebase_project.main.project
}

output "cloud_function_url" {
  description = "Cloud Function URL"
  value       = google_cloudfunctions2_function.api.service_config[0].uri
}

output "cloud_run_url" {
  description = "Cloud Run URL"
  value       = google_cloud_run_v2_service.api.uri
}

output "firebase_hosting_url" {
  description = "Firebase Hosting URL"
  value       = google_firebase_hosting_site.main.default_url
}
