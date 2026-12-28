output "zone_ids" {
  description = "Hosted zone IDs created in the target account"
  value = {
    tech       = aws_route53_zone.tech.zone_id
    inference  = aws_route53_zone.inference.zone_id
    lat        = aws_route53_zone.lat.zone_id
    club       = aws_route53_zone.club.zone_id
    info       = aws_route53_zone.info.zone_id
    hpass_id   = aws_route53_zone.hpass_id.zone_id
    hashp_link = aws_route53_zone.hashp_link.zone_id
  }
}

output "name_servers" {
  description = "Nameserver delegation targets for the hosted zones"
  value = {
    tech       = aws_route53_zone.tech.name_servers
    inference  = aws_route53_zone.inference.name_servers
    lat        = aws_route53_zone.lat.name_servers
    club       = aws_route53_zone.club.name_servers
    info       = aws_route53_zone.info.name_servers
    hpass_id   = aws_route53_zone.hpass_id.name_servers
    hashp_link = aws_route53_zone.hashp_link.name_servers
  }
}

output "hosted_zones" {
  description = "Hosted zone names"
  value = {
    tech       = aws_route53_zone.tech.name
    inference  = aws_route53_zone.inference.name
    lat        = aws_route53_zone.lat.name
    club       = aws_route53_zone.club.name
    info       = aws_route53_zone.info.name
    hpass_id   = aws_route53_zone.hpass_id.name
    hashp_link = aws_route53_zone.hashp_link.name
  }
}

output "mcp_record_fqdn" {
  description = "Public hostname of the self-hosted MCP gateway when enabled"
  value       = try(aws_route53_record.mcp[0].fqdn, null)
}

output "inference_console_record_fqdns" {
  description = "Public dashboard hostnames when its OVH IPv4 address is configured"
  value = var.inference_console_ipv4_address == null ? [] : [
    aws_route53_record.inference_console[0].fqdn,
    aws_route53_record.inference_console_www[0].fqdn,
  ]
}
