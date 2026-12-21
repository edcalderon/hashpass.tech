# Preserve the versioned CBWeek dev site objects while removing its pipeline,
# CloudFront distribution, DNS records, certificate, and supporting IAM roles.
removed {
  from = module.cbweek2026_pipeline.aws_s3_bucket.site

  lifecycle {
    destroy = false
  }
}
