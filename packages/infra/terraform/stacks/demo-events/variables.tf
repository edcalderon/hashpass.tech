variable "aws_region" {
  description = "AWS region containing the retained demo-site archive bucket."
  type        = string
  default     = "us-east-2"
}

variable "aws_profile" {
  description = "Authorized AWS CLI profile for this retired stack."
  type        = string
  default     = "hashpass"
}
