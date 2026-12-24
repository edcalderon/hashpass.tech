terraform {
  required_version = ">= 1.6.0, < 2.0.0"

  backend "local" {
    path = "../../../../config/keys/ovh-vm-baseline.tfstate"
  }

  required_providers {
    ovh = {
      source  = "ovh/ovh"
      version = "~> 2.26.0"
    }
  }
}

provider "ovh" {
  endpoint = "ovh-ca"
}
