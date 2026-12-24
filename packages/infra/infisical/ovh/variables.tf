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
  description = "OVH flavor name. d2-4 is the owner-approved initial Infisical host size; it is shared-capacity and single-node, and remains gated from production secrets."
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

variable "temporary_public_ssh" {
  description = "Allow provider TCP/22 ingress from any IPv4 for the SPA recovery path. Keep the host SPA gate active; disable only in a reviewed change that removes public SSH and SPA after private and OVH console recovery are verified."
  type        = bool
  default     = false
}

variable "enable_ssh_spa" {
  description = "Allow inbound fwknop Single Packet Authorization on UDP/62201. The port has no listening service and SPA grants only short-lived TCP/22 access after authentication."
  type        = bool
  default     = true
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

variable "recovery_instance_name" {
  description = "Temporary clean host name used to verify SSH before moving Infisical data from the inaccessible instance."
  type        = string
  default     = "hashpass-infisical-recovery-20261222"
}
