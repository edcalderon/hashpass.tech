# Preserve versioned site objects while removing the inactive host.
removed {
  from = aws_s3_bucket.site

  lifecycle {
    destroy = false
  }
}
