terraform {
  required_version = ">= 1.6.0, < 2.0.0"

  backend "local" {
    path = "../../../../../config/keys/infisical-route53.tfstate"
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region              = "us-east-1"
  allowed_account_ids = [var.expected_account_id]
}
