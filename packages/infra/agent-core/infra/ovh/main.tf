terraform {
  required_version = ">= 1.8, < 2.0"
  required_providers {
    openstack = {
      source = "terraform-provider-openstack/openstack"
      version = "~> 3.0"
    }
  }
}
provider "openstack" {}
variable "region" { type = string }
variable "image_id" { type = string }
variable "cpu_flavor_id" { type = string }
variable "network_id" { type = string }
variable "security_group" { type = string }
variable "key_pair" { type = string }
variable "gpu_flavor_id" {
  type = string
  default = ""
}
variable "enable_gpu" {
  type = bool
  default = false
}
resource "openstack_compute_instance_v2" "cpu" {
  name = "agent-core-cpu"
  region = var.region
  image_id = var.image_id
  flavor_id = var.cpu_flavor_id
  key_pair = var.key_pair
  security_groups = [var.security_group]
  network { uuid = var.network_id }
}
resource "openstack_compute_instance_v2" "gpu" {
  count = var.enable_gpu ? 1 : 0
  name = "agent-core-gpu"
  region = var.region
  image_id = var.image_id
  flavor_id = var.gpu_flavor_id
  key_pair = var.key_pair
  security_groups = [var.security_group]
  network { uuid = var.network_id }
}
