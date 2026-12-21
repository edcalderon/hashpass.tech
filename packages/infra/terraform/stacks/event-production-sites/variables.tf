variable "expected_account_id" {
  description = "Private expected production AWS account ID, verified against the hashpass profile."
  type        = string
  sensitive   = true
}

variable "aws_region" {
  description = "AWS region containing the retained event-site archive bucket."
  type        = string
  default     = "us-east-2"
}
