output "hostname" {
  description = "Infisical public hostname; network access remains source-restricted."
  value       = aws_route53_record.infisical_ipv4.fqdn
}

output "origin_ipv4" {
  description = "OVH IPv4 target for operational verification."
  value       = var.origin_ipv4
}
