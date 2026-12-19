variable "expected_account_id" {
  description = "Private expected HASHPASS AWS account ID; injected after an STS identity check."
  type        = string
  sensitive   = true

  validation {
    condition     = can(regex("^[0-9]{12}$", var.expected_account_id))
    error_message = "expected_account_id must be a 12-digit AWS account ID."
  }
}

variable "hosted_zone_name" {
  description = "Existing public Route 53 zone used for the Infisical hostname."
  type        = string
  default     = "hashpass.tech"

  validation {
    condition     = lower(trim(var.hosted_zone_name, ".")) == "hashpass.tech"
    error_message = "The initial Infisical DNS adapter is restricted to hashpass.tech."
  }
}

variable "record_name" {
  description = "Dedicated hostname for the Infisical service."
  type        = string
  default     = "secrets.hashpass.tech"

  validation {
    condition     = lower(trim(var.record_name, ".")) == "secrets.hashpass.tech"
    error_message = "The initial DNS adapter may manage only secrets.hashpass.tech."
  }
}

variable "origin_ipv4" {
  description = "Public IPv4 address of the OVH Infisical host."
  type        = string

  validation {
    condition     = can(cidrnetmask("${var.origin_ipv4}/32"))
    error_message = "origin_ipv4 must be a valid IPv4 address."
  }
}
