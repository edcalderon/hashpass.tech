variable "name_prefix" {
  description = "Prefix used for all resource names"
  type        = string
  default     = "bsl-hashpass"
}

variable "aws_region" {
  description = "AWS region containing the retained private BSL archive buckets"
  type        = string
  default     = "us-east-2"
}

variable "artifact_bucket_name" {
  description = "Existing pipeline artifact bucket whose lifecycle expires obsolete artifacts"
  type        = string
}

variable "tags" {
  description = "Tags applied to the retained private archive resources"
  type        = map(string)
  default     = {}
}
