output "public_ipv4" {
  description = "The host's public IPv4 address. Only SSH from admin_ipv4_cidr is allowed inbound."
  value = one(flatten([
    for network in ovh_cloud_instance.infisical.current_state.networks : [
      for address in network.addresses : address.ip
      if(network.id == null || network.id == "") && address.version == 4
    ]
  ]))
}

output "instance_id" {
  description = "OVH instance ID for operational tracking."
  value       = ovh_cloud_instance.infisical.id
}
