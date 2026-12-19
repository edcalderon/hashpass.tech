variable "service_name" {
  description = "OVH Public Cloud project ID, injected by the local runner from config/keys/ovh-infisical-project-id.txt."
  type        = string

  validation {
    condition     = length(trimspace(var.service_name)) > 0
    error_message = "A Public Cloud project ID is required."
  }
}

variable "region" {
  description = "OVH Public Cloud region for the Infisical host."
  type        = string
  default     = "BHS5"
}

variable "flavor_name" {
  description = "OVH flavor name. d2-4 is the owner-approved initial production size; it is shared-capacity and single-node."
  type        = string
  default     = "d2-4"
}

variable "image_name" {
  description = "Exact active image name from the OVH region catalog."
  type        = string
  default     = "Debian 12"
}

variable "admin_ipv4_cidr" {
  description = "Operator workstation public IPv4 CIDR. Must be one /32; used for SSH and Infisical HTTPS access."
  type        = string

  validation {
    condition     = can(cidrnetmask(var.admin_ipv4_cidr)) && endswith(var.admin_ipv4_cidr, "/32")
    error_message = "Set admin_ipv4_cidr to the operator's public IPv4 address with a /32 mask."
  }
}

variable "ssh_public_key_path" {
  description = "Path to the operator's public SSH key. The default is the existing OVH operations key."
  type        = string
  default     = "~/.ssh/hashpass-ovh-ops.pub"
}

variable "ssh_key_name" {
  description = "Name of the immutable SSH public key in the Public Cloud project."
  type        = string
  default     = "hashpass-infisical-ops"
}

variable "instance_name" {
  description = "Name of the Infisical host."
  type        = string
  default     = "hashpass-infisical-ca"
}
