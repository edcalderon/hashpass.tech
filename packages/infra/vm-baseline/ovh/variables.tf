variable "service_name" {
  description = "OVH Public Cloud project ID. Inject through a private local vars file or the guarded runner; never put API credentials here."
  type        = string

  validation {
    condition     = length(trimspace(var.service_name)) > 0
    error_message = "An OVH Public Cloud project ID is required."
  }
}

variable "region" {
  description = "OVH Public Cloud region for this VM."
  type        = string
  default     = "BHS5"
}

variable "flavor_name" {
  description = "Exact active public flavor name in the selected region."
  type        = string
  default     = "d2-4"
}

variable "image_name" {
  description = "Exact active public OS image name in the selected region."
  type        = string
  default     = "Debian 12"
}

variable "data_volume_size_gb" {
  description = "Optional encrypted persistent data-volume size in GiB; zero disables the volume."
  type        = number
  default     = 0

  validation {
    condition     = var.data_volume_size_gb == 0 || var.data_volume_size_gb >= 10
    error_message = "An enabled data volume must be at least 10 GiB."
  }
}

variable "data_volume_type" {
  description = "OVH Block Storage offer for the optional encrypted data volume."
  type        = string
  default     = "CLASSIC"

  validation {
    condition     = contains(["CLASSIC", "HIGH_SPEED", "HIGH_SPEED_GEN2"], var.data_volume_type)
    error_message = "Choose an OVH Block Storage offer; LUKS encryption is enabled separately."
  }
}

variable "instance_name" {
  description = "Unique, human-readable instance name."
  type        = string

  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{2,39}$", var.instance_name))
    error_message = "Use 3-40 lowercase letters, digits, and hyphens; start with a letter."
  }
}

variable "admin_ipv4_cidr" {
  description = "Operator public IPv4 CIDR for initial SSH. Must be one /32 when the ingress mode uses an IP allowlist."
  type        = string
  default     = null

  validation {
    condition     = var.admin_ipv4_cidr == null ? true : (can(cidrnetmask(var.admin_ipv4_cidr)) && endswith(var.admin_ipv4_cidr, "/32"))
    error_message = "Set the operator IPv4 address with a /32 mask or omit it when the selected mode does not use an IP allowlist."
  }
}

variable "ssh_public_key_path" {
  description = "Path to the operator public SSH key."
  type        = string
  default     = "~/.ssh/hashpass-ovh-ops.pub"
}

variable "ssh_key_name" {
  description = "Unique name for the public SSH key in this OVH project."
  type        = string
  default     = "hashpass-vm-baseline-ops"
}

variable "ssh_ingress_mode" {
  description = "cidr exposes TCP/22 only to admin_ipv4_cidr; cidr-spa adds UDP/62201 from the same /32 for SPA testing; temporary-key-only opens TCP/22 to any IPv4 during bootstrap with key-only SSH and must be removed after Tailscale is verified; spa exposes TCP/22 and UDP/62201 from any IPv4 and requires the active host SPA gate; tailscale removes public SSH ingress after tailnet and console recovery are verified."
  type        = string
  default     = "cidr"

  validation {
    condition     = contains(["cidr", "cidr-spa", "temporary-key-only", "spa", "tailscale"], var.ssh_ingress_mode)
    error_message = "ssh_ingress_mode must be cidr, cidr-spa, temporary-key-only, spa, or tailscale."
  }
}

variable "public_tcp_ports" {
  description = "Explicit public TCP ports for the service overlay (for example, [80, 443] for a public HTTPS site)."
  type        = list(number)
  default     = []

  validation {
    condition     = length(distinct(var.public_tcp_ports)) == length(var.public_tcp_ports) && alltrue([for port in var.public_tcp_ports : port >= 1 && port <= 65535])
    error_message = "Public application ports must be unique TCP ports between 1 and 65535."
  }
}
