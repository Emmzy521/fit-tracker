# Terraform Variables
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

variable "environment" {
  description = "Environment (dev, staging, prod)"
  type        = string
  default     = "dev"
  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "Environment must be dev, staging, or prod."
  }
}

variable "domain" {
  description = "Primary domain"
  type        = string
  default     = "fittracker.app"
}

variable "billing_account_id" {
  description = "GCP Billing Account ID"
  type        = string
  sensitive   = true
}

variable "vercel_api_token" {
  description = "Vercel API Token"
  type        = string
  sensitive   = true
}

variable "vercel_team_id" {
  description = "Vercel Team ID"
  type        = string
  default     = ""
}

variable "firebase_service_account_email" {
  description = "Firebase Service Account Email"
  type        = string
  default     = ""
}

variable "firebase_private_key" {
  description = "Firebase Private Key"
  type        = string
  sensitive   = true
  default     = ""
}

variable "firebase_client_email" {
  description = "Firebase Client Email"
  type        = string
  default     = ""
}

variable "sentry_dsn" {
  description = "Sentry DSN for error tracking"
  type        = string
  sensitive   = true
  default     = ""
}

variable "slack_webhook_url" {
  description = "Slack Webhook URL for notifications"
  type        = string
  sensitive   = true
  default     = ""
}

variable "email_notifications" {
  description = "Email addresses for notifications"
  type        = list(string)
  default     = ["admin@fittracker.app"]
}

variable "cost_budget_usd" {
  description = "Monthly cost budget in USD"
  type        = number
  default     = 100
  validation {
    condition     = var.cost_budget_usd > 0
    error_message = "Cost budget must be greater than 0."
  }
}

variable "min_instances" {
  description = "Minimum number of instances for auto-scaling"
  type        = number
  default     = 1
  validation {
    condition     = var.min_instances >= 0
    error_message = "Minimum instances must be 0 or greater."
  }
}

variable "max_instances" {
  description = "Maximum number of instances for auto-scaling"
  type        = number
  default     = 10
  validation {
    condition     = var.max_instances > var.min_instances
    error_message = "Maximum instances must be greater than minimum instances."
  }
}

variable "cpu_threshold" {
  description = "CPU threshold for auto-scaling (0.0-1.0)"
  type        = number
  default     = 0.7
  validation {
    condition     = var.cpu_threshold > 0 && var.cpu_threshold <= 1
    error_message = "CPU threshold must be between 0 and 1."
  }
}

variable "memory_threshold" {
  description = "Memory threshold for auto-scaling (0.0-1.0)"
  type        = number
  default     = 0.8
  validation {
    condition     = var.memory_threshold > 0 && var.memory_threshold <= 1
    error_message = "Memory threshold must be between 0 and 1."
  }
}

variable "redis_memory_size_gb" {
  description = "Redis memory size in GB"
  type        = number
  default     = 1
  validation {
    condition     = contains([1, 2, 4, 8, 16, 32], var.redis_memory_size_gb)
    error_message = "Redis memory size must be 1, 2, 4, 8, 16, or 32 GB."
  }
}

variable "redis_tier" {
  description = "Redis tier (BASIC or STANDARD_HA)"
  type        = string
  default     = "BASIC"
  validation {
    condition     = contains(["BASIC", "STANDARD_HA"], var.redis_tier)
    error_message = "Redis tier must be BASIC or STANDARD_HA."
  }
}

variable "enable_monitoring" {
  description = "Enable monitoring and alerting"
  type        = bool
  default     = true
}

variable "enable_cost_monitoring" {
  description = "Enable cost monitoring and budgets"
  type        = bool
  default     = true
}

variable "enable_auto_scaling" {
  description = "Enable auto-scaling"
  type        = bool
  default     = true
}

variable "backup_enabled" {
  description = "Enable automated backups"
  type        = bool
  default     = true
}

variable "backup_retention_days" {
  description = "Backup retention period in days"
  type        = number
  default     = 30
  validation {
    condition     = var.backup_retention_days >= 1 && var.backup_retention_days <= 365
    error_message = "Backup retention must be between 1 and 365 days."
  }
}
