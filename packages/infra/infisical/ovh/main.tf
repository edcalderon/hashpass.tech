data "ovh_cloud_instance_flavors" "catalog" {
  service_name = var.service_name
  region       = var.region
}

data "ovh_cloud_instance_images" "catalog" {
  service_name = var.service_name
  region       = var.region
}

locals {
  flavor_ids = [
    for flavor in data.ovh_cloud_instance_flavors.catalog.flavors :
    flavor.id if flavor.name == var.flavor_name && flavor.is_public
  ]

  image_ids = [
    for image in data.ovh_cloud_instance_images.catalog.images :
    image.id if image.name == var.image_name && lower(image.status) == "active"
  ]
}

resource "ovh_cloud_ssh_key" "operator" {
  service_name = var.service_name
  name         = var.ssh_key_name
  public_key   = trimspace(file(pathexpand(var.ssh_public_key_path)))

  lifecycle {
    prevent_destroy = true
  }
}

resource "ovh_cloud_security_group" "operator_ssh" {
  service_name = var.service_name
  region       = var.region
  name         = "hashpass-infisical-operator-ssh"
  description  = "Restricted Infisical HTTPS edge with ACME HTTP-01; API remains loopback-bound."

  rule = [
    {
      direction        = "INGRESS"
      ethernet_type    = "IPV4"
      protocol         = "TCP"
      port_range_min   = 22
      port_range_max   = 22
      remote_ip_prefix = var.admin_ipv4_cidr
      description      = "SSH from the operator workstation /32"
    },
    {
      direction        = "INGRESS"
      ethernet_type    = "IPV4"
      protocol         = "TCP"
      port_range_min   = 80
      port_range_max   = 80
      remote_ip_prefix = "0.0.0.0/0"
      description      = "Caddy ACME HTTP-01 and HTTPS redirect only"
    },
    {
      direction        = "INGRESS"
      ethernet_type    = "IPV4"
      protocol         = "TCP"
      port_range_min   = 443
      port_range_max   = 443
      remote_ip_prefix = var.admin_ipv4_cidr
      description      = "Infisical HTTPS from the operator workstation /32"
    },
  ]

  lifecycle {
    prevent_destroy = true
  }
}

resource "ovh_cloud_instance" "infisical" {
  service_name       = var.service_name
  region             = var.region
  name               = var.instance_name
  flavor_id          = one(local.flavor_ids)
  image_id           = one(local.image_ids)
  ssh_key_name       = ovh_cloud_ssh_key.operator.name
  security_group_ids = [ovh_cloud_security_group.operator_ssh.id]
  volumes = [
    {
      id   = ovh_cloud_storage_block_volume.infisical_data.id
      role = "DATA"
    },
  ]

  networks = [
    { auto_assign_public_ip = true },
  ]

  lifecycle {
    prevent_destroy = true
  }
}

resource "ovh_cloud_storage_block_volume" "infisical_data" {
  service_name = var.service_name
  name         = "hashpass-infisical-data"
  size         = 10
  region       = var.region
  volume_type  = "CLASSIC"

  # OVHcloud-managed LUKS key: the provider handles unlocking on attachment.
  encryption = {
    enabled = true
  }

  lifecycle {
    prevent_destroy = true
  }
}
