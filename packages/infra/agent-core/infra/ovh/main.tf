terraform {
  required_version = ">= 1.8, < 2.0"
  required_providers {
    ovh = {
      source  = "ovh/ovh"
      version = "~> 2.26.0"
    }
  }
}

variable "ovh_endpoint" {
  type    = string
  default = "ovh-ca"
}

provider "ovh" {
  endpoint = var.ovh_endpoint
}

variable "service_name" { type = string }
variable "region" { type = string }
variable "image_id" { type = string }
variable "cpu_flavor_id" { type = string }
variable "network_id" { type = string }
variable "subnet_id" { type = string }
variable "security_group_id" { type = string }
variable "ssh_key_name" { type = string }
variable "gpu_flavor_id" {
  type    = string
  default = ""
}
variable "enable_gpu" {
  type    = bool
  default = false
}

resource "ovh_cloud_instance" "cpu" {
  service_name       = var.service_name
  region             = var.region
  name               = "agent-core-cpu"
  image_id           = var.image_id
  flavor_id          = var.cpu_flavor_id
  ssh_key_name       = var.ssh_key_name
  security_group_ids = [var.security_group_id]

  networks = [
    {
      network_id = var.network_id
      subnet_id  = var.subnet_id
    }
  ]

  lifecycle {
    prevent_destroy = true
  }
}

resource "ovh_cloud_instance" "gpu" {
  count = var.enable_gpu ? 1 : 0

  service_name       = var.service_name
  region             = var.region
  name               = "agent-core-gpu"
  image_id           = var.image_id
  flavor_id          = var.gpu_flavor_id
  ssh_key_name       = var.ssh_key_name
  security_group_ids = [var.security_group_id]

  networks = [
    {
      network_id = var.network_id
      subnet_id  = var.subnet_id
    }
  ]
}
