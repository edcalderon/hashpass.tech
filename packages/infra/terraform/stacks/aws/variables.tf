variable "aws_region" {
  description = "AWS region for API Gateway and Lambda"
  type        = string
  default     = "us-east-1"
}

variable "name_prefix" {
  description = "Prefix used for resource names"
  type        = string
  default     = "hashpass"
}

variable "route53_zone_tech_name" {
  description = "Route53 hosted zone name for API domains"
  type        = string
  default     = "hashpass.tech"
}

variable "route53_zone_club_name" {
  description = "Route53 hosted zone name for the GitHub Pages club domain"
  type        = string
  default     = "hashpass.club"
}

variable "github_pages_domain" {
  description = "Canonical GitHub Pages domain for the club site"
  type        = string
  default     = "hashpass.club"
}

variable "site_custom_domain_name" {
  description = "Canonical production domain name for hashpass.tech"
  type        = string
  default     = "hashpass.tech"
}

variable "site_www_domain_name" {
  description = "WWW hostname for the production site"
  type        = string
  default     = "www.hashpass.tech"
}

variable "site_additional_domain_names" {
  description = "Additional production CloudFront aliases served by the same source-account front door"
  type        = list(string)
  default     = ["attending.hashpass.tech"]
}

variable "site_origin_domain_name" {
  description = "Origin domain name for the production CloudFront front door"
  type        = string
  default     = ""
}

variable "api_mapping_key" {
  description = "API mapping key exposed on custom domains. Leave empty for the current /api route layout."
  type        = string
  default     = ""
}

variable "lambda_zip_path" {
  description = "Path to packaged Lambda ZIP"
  type        = string
  default     = "../../../../lambda-deployment.zip"
}

variable "lambda_source_code_hash" {
  description = "Optional source hash for Lambda package"
  type        = string
  default     = null
}

variable "lambda_handler" {
  description = "Lambda handler"
  type        = string
  default     = "index.handler"
}

variable "lambda_runtime" {
  description = "Lambda runtime"
  type        = string
  default     = "nodejs24.x"
}

variable "lambda_memory_size" {
  description = "Lambda memory size"
  type        = number
  default     = 1024
}

variable "lambda_timeout" {
  description = "Lambda timeout seconds"
  type        = number
  default     = 30
}

variable "directus_urls" {
  description = "Directus URL per environment"
  type        = map(string)
  default = {
    dev  = "https://sso-dev.hashpass.co"
    prod = "https://sso.hashpass.co"
  }
}

variable "lambda_environment_overrides" {
  description = "Additional Lambda environment variables by environment"
  type        = map(map(string))
  default     = {}
}

variable "api_cors_origins" {
  description = "Allowed CORS origins by environment"
  type        = map(list(string))
  default = {
    dev = [
      "http://localhost:8081",
      "https://dev.hashpass.tech"
    ]
    prod = [
      "https://hashpass.tech",
      "https://www.hashpass.tech"
    ]
  }
}

variable "tags" {
  description = "Tags applied to AWS resources"
  type        = map(string)
  default     = {}
}
