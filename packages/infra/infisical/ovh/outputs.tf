output "public_ipv4" {
  description = "The host's public IPv4 address. Check the security-group SSH rule before connecting; its temporary bootstrap override allows key-only SSH from any IPv4 until Tailscale is verified."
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

output "encrypted_data_volume_id" {
  description = "OVH LUKS-encrypted data volume attached to the Infisical instance."
  value       = ovh_cloud_storage_block_volume.infisical_data.id
}

output "encrypted_data_at_rest" {
  description = "OVH-reported LUKS encryption state for the Infisical data volume."
  value       = ovh_cloud_storage_block_volume.infisical_data.current_state.encryption.enabled
}
