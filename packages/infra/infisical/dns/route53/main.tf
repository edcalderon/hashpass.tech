data "aws_route53_zone" "hashpass_tech" {
  name         = "${trim(var.hosted_zone_name, ".")}."
  private_zone = false
}

resource "aws_route53_record" "infisical_ipv4" {
  zone_id = data.aws_route53_zone.hashpass_tech.zone_id
  name    = var.record_name
  type    = "A"
  ttl     = 60
  records = [var.origin_ipv4]

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_route53_record" "infisical_caa" {
  zone_id = data.aws_route53_zone.hashpass_tech.zone_id
  name    = var.record_name
  type    = "CAA"
  ttl     = 300
  records = [
    "0 issue \"letsencrypt.org\"",
    "0 issuewild \";\"",
  ]

  lifecycle {
    prevent_destroy = true
  }
}
