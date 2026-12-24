variable "aws_region" {
  description = "Region for the independent Infisical backup bucket."
  type        = string
  default     = "us-east-2"
}

variable "noncurrent_version_expiration_days" {
  description = "How long deleted/overwritten Restic object versions remain recoverable."
  type        = number
  default     = 90
}
