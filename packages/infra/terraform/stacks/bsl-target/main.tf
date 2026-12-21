data "aws_caller_identity" "current" {}

# BSL hosting was retired on 2026-12-20. Keep these two buckets so their
# existing site assets remain available for archival recovery, but prevent
# accidental deletion and block all public access.
resource "aws_s3_bucket" "bsl_dev_site" {
  bucket = "${var.name_prefix}-bsl-dev-site-${data.aws_caller_identity.current.account_id}-${var.aws_region}"
  tags   = merge(var.tags, { Environment = "dev", Service = "bsl-web-archive" })

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_s3_bucket_public_access_block" "bsl_dev_site" {
  bucket = aws_s3_bucket.bsl_dev_site.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket" "bsl_prod_site" {
  bucket = "${var.name_prefix}-bsl-prod-site-${data.aws_caller_identity.current.account_id}-${var.aws_region}"
  tags   = merge(var.tags, { Environment = "production", Service = "bsl-web-archive" })

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_s3_bucket_public_access_block" "bsl_prod_site" {
  bucket = aws_s3_bucket.bsl_prod_site.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# The existing BSL pipeline artifact bucket is shared storage and is not
# deleted by this stack. Keep its short lifecycle so any old artifacts expire.
resource "aws_s3_bucket_lifecycle_configuration" "pipeline_artifacts" {
  bucket = var.artifact_bucket_name

  rule {
    id     = "expire-ci-artifacts"
    status = "Enabled"

    filter {}

    expiration {
      days = 14
    }

    noncurrent_version_expiration {
      noncurrent_days = 7
    }

    abort_incomplete_multipart_upload {
      days_after_initiation = 1
    }
  }
}
