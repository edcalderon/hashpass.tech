# Infisical Route 53 adapter

This adapter manages only `secrets.hashpass.tech` in the existing public
`hashpass.tech` hosted zone. It creates an IPv4 record for the OVH host and a
CAA policy allowing Let's Encrypt to issue the host certificate while denying
wildcard issuance. It does not create a hosted zone, change NS delegation, or
manage other records.

Route 53 is public DNS in this setup. It does not provide private routing or
access control. The Infisical application remains on loopback behind the
optional Caddy edge profile. OVH's security group and host firewall must allow
port 80 only for ACME HTTP-01/HTTPS redirect and port 443 only from the approved
operator `/32` before the edge profile is started.

## Run safely

1. Load the expected AWS account ID into `AWS_TARGET_ACCOUNT_ID` from the
operator's private account record. Do not put it in this directory or print
it. `terraform-route53.py` runs `sts get-caller-identity` and refuses all
Terraform commands unless the `hashpass` profile matches.
2. Copy `terraform.tfvars.example` to
   `config/keys/infisical-route53.tfvars`, replace the OVH public IPv4, and
   set the local file to mode `0600`.
3. Initialize and review a plan before any apply:

   ```bash
   python3 packages/infra/infisical/scripts/terraform-route53.py init
   python3 packages/infra/infisical/scripts/terraform-route53.py plan
   python3 packages/infra/infisical/scripts/terraform-route53.py apply
   ```

State is stored in the ignored, mode-`0600` `config/keys/` directory. Back it
up encrypted; never commit state or the local variable file.

DNSSEC signing is not enabled on the existing Route 53 zones. The domains are
not listed under Route 53 Domains, so publishing the Route 53 DS record must be
coordinated with the actual registrar after signing is enabled. Treat that as a
separate review: a mismatched DS record can make the domain fail to resolve.
