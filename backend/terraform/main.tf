terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }
}

provider "google" {
  project = var.project_id
  region  = var.region
}

resource "google_redis_instance" "faidaa_cache" {
  name           = "faidaa-cache"
  tier           = "BASIC"
  memory_size_gb = 1
  region         = var.region
}

resource "google_cloud_run_service" "faidaa_api" {
  name     = "faidaa-api"
  location = var.region

  template {
    spec {
      containers {
        image = "gcr.io/${var.project_id}/faidaa-api:latest"
        env {
          name  = "REDIS_URL"
          value = google_redis_instance.faidaa_cache.host
        }
      }
    }
  }
}

