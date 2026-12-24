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

  recovery_cloud_config = templatefile("${path.module}/cloud-init/recovery.yaml.tftpl", {
    sshd_config = file("${path.module}/../ssh/sshd_config.d/00-hashpass-hardening.conf")
  })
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

  rule = concat([
    {
      direction        = "INGRESS"
      ethernet_type    = "IPV4"
      protocol         = "TCP"
      port_range_min   = 22
      port_range_max   = 22
      remote_ip_prefix = var.temporary_public_ssh ? "0.0.0.0/0" : var.admin_ipv4_cidr
      description      = var.temporary_public_ssh ? "Provider ingress for host-gated fwknop SPA recovery; retain only while SPA is active" : "SSH from the operator workstation /32"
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
    ], var.enable_ssh_spa ? [{
      direction        = "INGRESS"
      ethernet_type    = "IPV4"
      protocol         = "UDP"
      port_range_min   = 62201
      port_range_max   = 62201
      remote_ip_prefix = "0.0.0.0/0"
      description      = "fwknop encrypted SPA; no service response; grants short-lived SSH only after authentication"
  }] : [])

  lifecycle {
    prevent_destroy = true
  }
}

# Bootstrap a clean OS without the data volume, verify key-only SSH, then
# attach the preserved encrypted volume after the old host has been removed.
# Cloud-init writes the SSH policy and emits the public host fingerprint to the
# OVH serial console. The provider's user_data is write-only; changes are
# intentionally ignored after first boot to avoid reinstalling the root disk.
resource "ovh_cloud_instance" "infisical" {
  service_name = var.service_name
  region       = var.region
  name         = var.recovery_instance_name
  flavor_id    = one(local.flavor_ids)
  image_id     = one(local.image_ids)
  ssh_key_name = ovh_cloud_ssh_key.operator.name

  security_group_ids = [ovh_cloud_security_group.operator_ssh.id]
  networks           = [{ auto_assign_public_ip = true }]
  volumes = [
    {
      id   = ovh_cloud_storage_block_volume.infisical_data.id
      role = "DATA"
    },
  ]
  user_data = base64encode(local.recovery_cloud_config)

  lifecycle {
    prevent_destroy = true
    # OVH does not return user_data after create. Updating it would reinstall
    # the instance and erase its root disk, so retain the bootstrap definition
    # for reproducibility without applying it after first boot.
    ignore_changes = [user_data]
  }
}

moved {
  from = ovh_cloud_instance.recovery
  to   = ovh_cloud_instance.infisical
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
