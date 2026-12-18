# OVH Public Cloud host for Infisical

This adapter uses the official [`ovh/ovh`](https://registry.terraform.io/providers/ovh/ovh/latest/docs)
Terraform provider. It creates one Debian host, an SSH key entry, and a
security group that permits SSH from one operator IPv4 `/32`. It does not open
HTTP/HTTPS; the Infisical Compose package binds its UI to host loopback for an
SSH tunnel or a later approved private edge.

## Status and prerequisites

The first OVH Public Cloud project was created manually as required by OVH. The
project-scoped API credential is pending one-time browser approval. No VM has
been created yet.

Before running Terraform:

1. Open `config/keys/ovh-infisical-validation.txt` from the local workspace and
follow the OVH approval link while signed in to the OVH account. The link is
one-time and is kept out of Git.
2. Confirm the approved credential is saved at
   `config/keys/ovh-infisical.txt`, and the project ID at
   `config/keys/ovh-infisical-project-id.txt`. Both files must have mode `0600`.
3. Copy this directory's `terraform.tfvars.example` to `terraform.tfvars` and
   replace `admin_ipv4_cidr` with the operator workstation's current public
   IPv4 `/32`. Keep the local file at mode `0600`. Do not use `0.0.0.0/0`.
4. Confirm `region` is enabled for the HASHPASS project. The default is OVH's
   Canada region `BHS5`; set the actual project region if OVH reports a
   different region code.
5. Use a Terraform version `>= 1.6.0` and the tracked provider lock file after
   the first `init`.

The local runner reads the private credential and project ID files, injects
them into the provider environment, sets a restrictive file-creation umask,
and invokes Terraform without printing credential values:

```bash
python3 packages/infra/infisical/scripts/terraform-ovh.py init
python3 packages/infra/infisical/scripts/terraform-ovh.py plan
python3 packages/infra/infisical/scripts/terraform-ovh.py apply
```

The Terraform state is stored at the ignored, root-only path
`config/keys/ovh-infisical.tfstate`. Back up this state with the operator's
secure recovery material before moving Terraform operations to another
workstation. The state contains OVH resource metadata and the public SSH key,
not the OVH API credentials. Do not commit state or `.tfvars` files.

## Size, access, and limits

The default `b2-7` flavor provides 2 vCPU, 7 GB RAM, and 50 GB SSD. OVH lists it
at about CA$40.28/month before VAT. A public IPv4 is about CA$3.15/month before
VAT; backup storage is additional. Prices are pay-as-you-go and may change.
Check OVH's [current Canada price list](https://www.ovhcloud.com/en-ca/public-cloud/prices/)
before applying.

This is a single-node MVP host, not a high-availability secrets platform.
Keep CIG Infisical and the current AWS bootstrap active until the owned instance
has private operator access, independent encrypted backups, and a successful
isolated restore rehearsal. Do not put production secrets into this instance
before those checks pass.

The Terraform lifecycle blocks protect the host, SSH key, and security group
from accidental destruction. The scoped OVH key allows reads, creates, and
updates in the HASHPASS Public Cloud project and has no delete, billing, order,
or project-termination permission. Use an account owner break-glass key for
intentional cleanup.
