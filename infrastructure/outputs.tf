# Terraform Outputs
output "project_id" {
  description = "GCP Project ID"
  value       = var.project_id
}

output "environment" {
  description = "Environment name"
  value       = var.environment
}

output "region" {
  description = "GCP Region"
  value       = var.region
}

# Redis Configuration
output "redis_host" {
  description = "Redis instance host"
  value       = google_redis_instance.cache.host
  sensitive   = true
}

output "redis_port" {
  description = "Redis instance port"
  value       = google_redis_instance.cache.port
}

output "redis_memory_size_gb" {
  description = "Redis memory size in GB"
  value       = google_redis_instance.cache.memory_size_gb
}

# Firebase Configuration
output "firebase_project_id" {
  description = "Firebase Project ID"
  value       = firebase_project.main.project
}

output "firestore_database_name" {
  description = "Firestore database name"
  value       = google_firestore_database.main.name
}

# API Endpoints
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

# Network Configuration
output "vpc_network_name" {
  description = "VPC Network name"
  value       = google_compute_network.main.name
}

output "vpc_subnet_name" {
  description = "VPC Subnet name"
  value       = google_compute_subnetwork.main.name
}

output "vpc_connector_name" {
  description = "VPC Connector name"
  value       = google_vpc_access_connector.main.name
}

# Monitoring Configuration
output "monitoring_notification_channel" {
  description = "Monitoring notification channel"
  value       = google_monitoring_notification_channel.email.name
}

output "alert_policies" {
  description = "Alert policies created"
  value = {
    high_error_rate = google_monitoring_alert_policy.high_error_rate.name
    high_latency    = google_monitoring_alert_policy.high_latency.name
  }
}

# Cost Monitoring
output "billing_budget_name" {
  description = "Billing budget name"
  value       = google_billing_budget.monthly.name
}

output "cost_budget_amount" {
  description = "Cost budget amount in USD"
  value       = google_billing_budget.monthly.amount[0].specified_amount[0].units
}

# Auto-scaling Configuration
output "auto_scaling_config" {
  description = "Auto-scaling configuration"
  value = {
    min_instances = google_cloudfunctions2_function.api.service_config[0].min_instance_count
    max_instances = google_cloudfunctions2_function.api.service_config[0].max_instance_count
    cpu_threshold = var.cpu_threshold
    memory_threshold = var.memory_threshold
  }
}

# Storage Configuration
output "storage_bucket_name" {
  description = "Storage bucket name for functions"
  value       = google_storage_bucket.functions.name
}

# Security Configuration
output "firestore_rules_deployed" {
  description = "Firestore security rules deployment status"
  value       = google_firestore_database.rules != null
}

output "iam_roles_configured" {
  description = "IAM roles configuration status"
  value       = google_cloud_run_service_iam_member.public != null
}

# Environment-specific outputs
output "environment_urls" {
  description = "Environment-specific URLs"
  value = {
    api_url        = google_cloudfunctions2_function.api.service_config[0].uri
    frontend_url   = google_firebase_hosting_site.main.default_url
    monitoring_url = "https://console.cloud.google.com/monitoring?project=${var.project_id}"
    billing_url    = "https://console.cloud.google.com/billing?project=${var.project_id}"
  }
}

# Deployment information
output "deployment_info" {
  description = "Deployment information"
  value = {
    terraform_version = ">= 1.0"
    deployed_at      = timestamp()
    environment      = var.environment
    region          = var.region
    project_id      = var.project_id
  }
}
