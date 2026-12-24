data "aws_caller_identity" "current" {}

locals {
  bucket_name = "hashpass-infisical-backups-${data.aws_caller_identity.current.account_id}-${var.aws_region}"
}

resource "aws_s3_bucket" "infisical_backups" {
  bucket = local.bucket_name

  lifecycle {
    prevent_destroy = true
  }

  tags = {
    Purpose   = "infisical-backups"
    DataClass = "development-secrets-backups"
    ManagedBy = "terraform"
    Stack     = "hashpass-infisical-backups"
  }
}

resource "aws_s3_bucket_public_access_block" "infisical_backups" {
  bucket                  = aws_s3_bucket.infisical_backups.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_ownership_controls" "infisical_backups" {
  bucket = aws_s3_bucket.infisical_backups.id

  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_versioning" "infisical_backups" {
  bucket = aws_s3_bucket.infisical_backups.id

  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "infisical_backups" {
  bucket = aws_s3_bucket.infisical_backups.id

  rule {
    bucket_key_enabled = true

    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "infisical_backups" {
  bucket = aws_s3_bucket.infisical_backups.id

  depends_on = [aws_s3_bucket_versioning.infisical_backups]

  rule {
    id     = "expire-old-versions-and-abort-incomplete-uploads"
    status = "Enabled"
    filter {}

    noncurrent_version_expiration {
      noncurrent_days = var.noncurrent_version_expiration_days
    }

    abort_incomplete_multipart_upload {
      days_after_initiation = 7
    }
  }
}

data "aws_iam_policy_document" "tls_only" {
  statement {
    sid     = "DenyInsecureTransport"
    effect  = "Deny"
    actions = ["s3:*"]

    resources = [
      aws_s3_bucket.infisical_backups.arn,
      "${aws_s3_bucket.infisical_backups.arn}/*",
    ]

    principals {
      type        = "*"
      identifiers = ["*"]
    }

    condition {
      test     = "Bool"
      variable = "aws:SecureTransport"
      values   = ["false"]
    }
  }
}

resource "aws_s3_bucket_policy" "tls_only" {
  bucket = aws_s3_bucket.infisical_backups.id
  policy = data.aws_iam_policy_document.tls_only.json

  depends_on = [aws_s3_bucket_public_access_block.infisical_backups]
}

data "aws_iam_policy_document" "backup_operator_trust" {
  statement {
    sid     = "AllowCurrentHashpassOperator"
    effect  = "Allow"
    actions = ["sts:AssumeRole"]

    principals {
      type        = "AWS"
      identifiers = [data.aws_caller_identity.current.arn]
    }
  }
}

resource "aws_iam_role" "backup_operator" {
  name                 = "hashpass-infisical-backup-operator"
  description          = "Short-lived, prefix-scoped access for operator-run Infisical development backups"
  assume_role_policy   = data.aws_iam_policy_document.backup_operator_trust.json
  max_session_duration = 3600

  tags = {
    Purpose   = "infisical-backups"
    DataClass = "development-secrets-backups"
    ManagedBy = "terraform"
    Stack     = "hashpass-infisical-backups"
  }

  lifecycle {
    precondition {
      condition     = can(regex("^arn:aws:iam::[0-9]{12}:user/.+$", data.aws_caller_identity.current.arn))
      error_message = "The backup operator role must trust one exact IAM user ARN from the guarded hashpass profile."
    }
  }
}

data "aws_iam_policy_document" "backup_operator_s3" {
  statement {
    sid    = "ListOnlyInfisicalDevelopmentPrefix"
    effect = "Allow"
    actions = [
      "s3:GetBucketLocation",
      "s3:ListBucket",
      "s3:ListBucketMultipartUploads",
    ]
    resources = [aws_s3_bucket.infisical_backups.arn]

    condition {
      test     = "StringLike"
      variable = "s3:prefix"
      values   = ["infisical-dev", "infisical-dev/*"]
    }
  }

  statement {
    sid    = "ReadWriteAndPruneOnlyInfisicalDevelopmentObjects"
    effect = "Allow"
    actions = [
      "s3:AbortMultipartUpload",
      "s3:DeleteObject",
      "s3:GetObject",
      "s3:ListMultipartUploadParts",
      "s3:PutObject",
    ]
    resources = ["${aws_s3_bucket.infisical_backups.arn}/infisical-dev/*"]
  }
}

resource "aws_iam_role_policy" "backup_operator_s3" {
  name   = "infisical-development-restic-prefix"
  role   = aws_iam_role.backup_operator.id
  policy = data.aws_iam_policy_document.backup_operator_s3.json
}
