locals {
  common_tags = merge(var.tags, {
    ManagedBy = "terraform"
    Project   = "hashpass"
    Stack     = "hashpass-dns"
  })
}

resource "aws_route53_zone" "tech" {
  name    = trim(var.tech_zone_name, ".")
  comment = "HashPass target hosted zone for ${trim(var.tech_zone_name, ".")}"
  tags    = merge(local.common_tags, { Domain = trim(var.tech_zone_name, ".") })
}

resource "aws_route53_zone" "inference" {
  name    = trim(var.inference_zone_name, ".")
  comment = "Shared multi-project inference API zone"
  tags    = merge(local.common_tags, { Domain = trim(var.inference_zone_name, ".") })
}

resource "aws_route53_zone" "lat" {
  name    = trim(var.lat_zone_name, ".")
  comment = "HashPass target hosted zone for ${trim(var.lat_zone_name, ".")}"
  tags    = merge(local.common_tags, { Domain = trim(var.lat_zone_name, ".") })
}

resource "aws_route53_zone" "club" {
  name    = trim(var.club_zone_name, ".")
  comment = "HashPass target hosted zone for ${trim(var.club_zone_name, ".")}"
  tags    = merge(local.common_tags, { Domain = trim(var.club_zone_name, ".") })
}

resource "aws_route53_zone" "info" {
  name    = trim(var.info_zone_name, ".")
  comment = "HashPass target hosted zone for ${trim(var.info_zone_name, ".")}"
  tags    = merge(local.common_tags, { Domain = trim(var.info_zone_name, ".") })
}

resource "aws_route53_record" "mcp" {
  count = var.mcp_ipv4_address == null ? 0 : 1

  zone_id = aws_route53_zone.tech.zone_id
  name    = "mcp.${trim(var.tech_zone_name, ".")}"
  type    = "A"
  ttl     = 300
  records = [var.mcp_ipv4_address]
}

resource "aws_route53_record" "inference_console" {
  count = var.inference_console_ipv4_address == null ? 0 : 1

  zone_id = aws_route53_zone.inference.zone_id
  name    = trim(var.inference_zone_name, ".")
  type    = "A"
  ttl     = 300
  records = [var.inference_console_ipv4_address]
}

resource "aws_route53_record" "inference_console_www" {
  count = var.inference_console_ipv4_address == null ? 0 : 1

  zone_id = aws_route53_zone.inference.zone_id
  name    = "www.${trim(var.inference_zone_name, ".")}"
  type    = "CNAME"
  ttl     = 300
  records = [aws_route53_record.inference_console[0].fqdn]
}

# hpass.id and hashp.link back the multi-domain QR/short-link redirect
# (see packages/infra/terraform/stacks/hashpass-links-api) -- both are
# registered at Spaceship and, as of this stack's last apply, still on
# Spaceship's default launch1/launch2.spaceship.net nameservers. Creating
# these zones has no external effect until their NS records are updated at
# the registrar to the 4 values in this stack's name_servers output; that
# cutover is manual and happens outside Terraform.
resource "aws_route53_zone" "hpass_id" {
  name    = trim(var.hpass_id_zone_name, ".")
  comment = "HashPass target hosted zone for ${trim(var.hpass_id_zone_name, ".")}"
  tags    = merge(local.common_tags, { Domain = trim(var.hpass_id_zone_name, ".") })
}

resource "aws_route53_zone" "hashp_link" {
  name    = trim(var.hashp_link_zone_name, ".")
  comment = "HashPass target hosted zone for ${trim(var.hashp_link_zone_name, ".")}"
  tags    = merge(local.common_tags, { Domain = trim(var.hashp_link_zone_name, ".") })
}
