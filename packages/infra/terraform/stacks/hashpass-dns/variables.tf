variable "aws_region" {
  description = "AWS region where the hosted zones should be created"
  type        = string
  default     = "us-east-2"
}

variable "tech_zone_name" {
  description = "Primary HashPass hosted zone name"
  type        = string
  default     = "hashpass.tech"
}

variable "inference_zone_name" {
  description = "Hosted zone for the shared multi-project inference API"
  type        = string
  default     = "hash.technology"
}

variable "inference_console_ipv4_address" {
  description = "Optional OVH public IPv4 address serving the internal inference console at the hash.technology apex"
  type        = string
  default     = null
  nullable    = true

  validation {
    condition = var.inference_console_ipv4_address == null || (
      can(regex("^([0-9]{1,3}\\.){3}[0-9]{1,3}$", var.inference_console_ipv4_address)) &&
      try(alltrue([
        for octet in split(".", var.inference_console_ipv4_address) : tonumber(octet) <= 255
      ]), false)
    )
    error_message = "inference_console_ipv4_address must be a valid IPv4 address or null."
  }
}

variable "dev_zone_name" {
  description = "Deprecated. dev.hashpass.tech is now hosted in the parent hashpass.tech zone and no separate target hosted zone is created."
  type        = string
  default     = "dev.hashpass.tech"
}

variable "mcp_ipv4_address" {
  description = "Optional public IPv4 address for the self-hosted MCP gateway. Leave null to omit the record."
  type        = string
  default     = null
  nullable    = true

  validation {
    condition = var.mcp_ipv4_address == null || (
      can(regex("^([0-9]{1,3}\\.){3}[0-9]{1,3}$", var.mcp_ipv4_address)) &&
      try(alltrue([
        for octet in split(".", var.mcp_ipv4_address) : tonumber(octet) <= 255
      ]), false)
    )
    error_message = "mcp_ipv4_address must be a valid IPv4 address or null."
  }
}

variable "lat_zone_name" {
  description = "Legacy HashPass LAT hosted zone name"
  type        = string
  default     = "hashpass.lat"
}

variable "club_zone_name" {
  description = "HashPass club hosted zone name"
  type        = string
  default     = "hashpass.club"
}

variable "info_zone_name" {
  description = "HashPass information hosted zone name"
  type        = string
  default     = "hashpass.info"
}

variable "hpass_id_zone_name" {
  description = "Primary short-link/QR hosted zone name for the HashPass Links redirect service"
  type        = string
  default     = "hpass.id"
}

variable "hashp_link_zone_name" {
  description = "Defensive-alias hosted zone name for the HashPass Links redirect service"
  type        = string
  default     = "hashp.link"
}

variable "tags" {
  description = "Tags applied to hosted zones"
  type        = map(string)
  default     = {}
}
