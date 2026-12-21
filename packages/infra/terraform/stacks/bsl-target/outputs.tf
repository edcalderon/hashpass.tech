output "retained_site_buckets" {
  description = "Private archival buckets retained after BSL hosting retirement."
  value = {
    development = aws_s3_bucket.bsl_dev_site.bucket
    production  = aws_s3_bucket.bsl_prod_site.bucket
  }
}
