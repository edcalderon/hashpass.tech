output "bucket_name" {
  description = "Private, versioned S3 bucket for encrypted Restic snapshots."
  value       = aws_s3_bucket.infisical_backups.bucket
}

output "bucket_arn" {
  description = "Bucket ARN for future least-privilege backup roles."
  value       = aws_s3_bucket.infisical_backups.arn
}
