output "public_ipv4" {
  description = "Public IPv4 address; ingress is controlled by the selected SSH mode."
  value = one(flatten([
    for network in ovh_cloud_instance.baseline.current_state.networks : [
      for address in network.addresses : address.ip
      if(network.id == null || network.id == "") && address.version == 4
    ]
  ]))
}

output "instance_id" {
  description = "OVH instance ID for operational tracking."
  value       = ovh_cloud_instance.baseline.id
}

output "root_disk_encryption_status" {
  description = "This adapter uses the image boot disk and does not configure boot-disk encryption."
  value       = "not_configured_by_this_blueprint"
}
