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

  ssh_remote_prefix = contains(["spa", "temporary-key-only"], var.ssh_ingress_mode) ? "0.0.0.0/0" : var.admin_ipv4_cidr

  baseline_cloud_config = templatefile("${path.module}/cloud-init/baseline.yaml.tftpl", {
    sshd_config = file("${path.module}/cloud-init/00-hashpass-vm-baseline.conf")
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
  name         = "${var.instance_name}-ingress"
  description  = "Hardened base VM: operator SSH only, with optional SPA-gated recovery."

  rule = concat(
    var.ssh_ingress_mode == "tailscale" ? [] : [{
      direction        = "INGRESS"
      ethernet_type    = "IPV4"
      protocol         = "TCP"
      port_range_min   = 22
      port_range_max   = 22
      remote_ip_prefix = local.ssh_remote_prefix
      description      = var.ssh_ingress_mode == "spa" ? "Host nftables must drop all new SSH without valid fwknop SPA" : var.ssh_ingress_mode == "temporary-key-only" ? "Temporary key-only bootstrap; remove after Tailscale is verified" : "Initial key-only SSH from operator IPv4 /32"
    }],
    contains(["cidr-spa", "spa"], var.ssh_ingress_mode) ? [{
      direction        = "INGRESS"
      ethernet_type    = "IPV4"
      protocol         = "UDP"
      port_range_min   = 62201
      port_range_max   = 62201
      remote_ip_prefix = var.ssh_ingress_mode == "spa" ? "0.0.0.0/0" : var.admin_ipv4_cidr
      description      = var.ssh_ingress_mode == "spa" ? "fwknop encrypted SPA; host gate opens SSH only for the packet source" : "fwknop SPA from operator IPv4 /32 for staged verification"
    }] : [],
    [for port in var.public_tcp_ports : {
      direction        = "INGRESS"
      ethernet_type    = "IPV4"
      protocol         = "TCP"
      port_range_min   = port
      port_range_max   = port
      remote_ip_prefix = "0.0.0.0/0"
      description      = "Public application endpoint"
    }]
  )

  lifecycle {
    prevent_destroy = true

    precondition {
      condition     = !contains(["cidr", "cidr-spa"], var.ssh_ingress_mode) || var.admin_ipv4_cidr != null
      error_message = "cidr and cidr-spa ingress modes require the operator public IPv4 /32."
    }

    precondition {
      condition     = length(distinct(var.public_tcp_ports)) == length(var.public_tcp_ports) && alltrue([for port in var.public_tcp_ports : port >= 1 && port <= 65535])
      error_message = "Public application ports must be unique TCP ports between 1 and 65535."
    }
  }
}

resource "ovh_cloud_instance" "baseline" {
  service_name = var.service_name
  region       = var.region
  name         = var.instance_name
  flavor_id    = one(local.flavor_ids)
  image_id     = one(local.image_ids)
  ssh_key_name = ovh_cloud_ssh_key.operator.name

  security_group_ids = [ovh_cloud_security_group.operator_ssh.id]
  networks           = [{ auto_assign_public_ip = true }]
  volumes = var.data_volume_size_gb > 0 ? [{
    id   = ovh_cloud_storage_block_volume.data[0].id
    role = "DATA"
  }] : []
  user_data = base64encode(local.baseline_cloud_config)

  lifecycle {
    prevent_destroy = true

    # OVH does not return user_data after create. Replacing it can reinstall
    # the boot disk, so apply bootstrap changes only to new instances.
    ignore_changes = [user_data]
  }
}

resource "ovh_cloud_storage_block_volume" "data" {
  count        = var.data_volume_size_gb > 0 ? 1 : 0
  service_name = var.service_name
  region       = var.region
  name         = "${var.instance_name}-data"
  size         = var.data_volume_size_gb
  volume_type  = var.data_volume_type

  encryption = {
    enabled = true
  }

  lifecycle {
    prevent_destroy = true
  }
}
