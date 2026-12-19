# OVH Public Cloud host for Infisical

This adapter uses the official [`ovh/ovh`](https://registry.terraform.io/providers/ovh/ovh/latest/docs)
Terraform provider. It manages one Debian host, an SSH key entry, a security
group, and an encrypted data volume. The live security group currently permits
SSH from one operator IPv4 `/32`, TCP/80 for ACME HTTP-01/HTTPS redirection,
and TCP/443 from that same `/32`. The firewall update was applied on
2026-12-18. Caddy is not deployed and Infisical remains bound to host loopback.

## Status and prerequisites

The OVH Public Cloud bootstrap completed in the HASHPASS project. The official
`ovh/ovh` Terraform provider manages one `d2-4` instance in `BHS5`, the operator
SSH key, a security group, and a 10 GB Block Storage volume with LUKS
encryption enabled. The live security group allows TCP/22 and TCP/443 from the
operator `/32`, plus TCP/80 for ACME. Caddy is not listening yet. OVH reports
encryption enabled. The volume is mounted at `/srv/hashpass-infisical`;
Docker, containerd, Infisical runtime configuration, PostgreSQL data, and Redis
data use that mount. Docker and containerd require the mount before starting.
The Infisical API responds over loopback and PostgreSQL/Redis are healthy.
The API and database services are not publicly listening; TCP/22 is currently
the only public listener. The timer unit for backups is not installed on the
current host.

The Route 53 public zone for `hashpass.tech` is authoritative, but
`secrets.hashpass.tech` has no record yet. Use this hostname for continuity
after the restricted Caddy edge profile is ready. The OVH security-group
change is applied: TCP/80 is open for ACME HTTP-01/HTTPS redirects and TCP/443
is limited to the operator's existing IPv4 `/32`. The profile applies the
same CIDR check in Caddy and UFW. Caddy and the Ansible-managed UFW edge rules
remain off until Route 53 and the operator source are confirmed. Infisical
itself stays bound to loopback; the hostname still has no DNS record.

A read-only Route 53 inventory on 2026-12-18 found DNSSEC signing disabled and
no CAA record. The separate Route 53 adapter adds the A and Let's Encrypt CAA
records for `secrets.hashpass.tech`; it does not enable DNSSEC. The domains are
not listed in Route 53 Domains, so verify the registrar before enabling
signing and publishing a DS record. Route 53 is public DNS here, not an access
proxy or private network.

The 50 GB OS boot disk is still a local root disk with no verified at-rest
encryption. The encrypted data volume protects Infisical state and runtime
keys, but does not cover the operating system or SSH host keys. Resolve this
before loading production secrets.

The one-time applies used the local OVH admin credential after the
project-scoped credential was rejected by OVH as invalid. The routine runner
below still reads only `config/keys/ovh-infisical.txt`; that credential must be
reissued with the required project-scoped permissions and verified before
future Terraform plan/apply operations. Keep the admin credential out of CI
and do not use it as the routine runner identity.

Before the next Terraform operation:

1. Confirm the project-scoped credential is valid and saved at
   `config/keys/ovh-infisical.txt`, and the project ID at
   `config/keys/ovh-infisical-project-id.txt`. Both files must have mode `0600`.
2. Copy this directory's `terraform.tfvars.example` to `terraform.tfvars` and
   replace `admin_ipv4_cidr` with the operator workstation's current public
   IPv4 `/32`. Keep the local file at mode `0600`. Do not use `0.0.0.0/0`.
3. Use Terraform version `>= 1.6.0` and the tracked provider lock file.

The local OVH runner reads the private credential and project ID files, injects
them into the provider environment, sets a restrictive file-creation umask,
and invokes Terraform without printing credential values:

```bash
python3 packages/infra/infisical/scripts/terraform-ovh.py init
python3 packages/infra/infisical/scripts/terraform-ovh.py plan
python3 packages/infra/infisical/scripts/terraform-ovh.py apply
```

The Terraform state and saved plan are stored under the ignored, mode-`0600`
path `config/keys/`. The state is needed to safely manage the VM. Back it up
encrypted alongside the operator recovery material before moving Terraform
operations to another workstation. The state contains OVH resource metadata
and the public SSH key, not the OVH API credentials. Do not commit state,
plans, credentials, or `.tfvars` files.

## Size, access, and limits

The owner approved the `d2-4` Discovery flavor for initial production. It
provides 2 vCPU, 4 GB RAM, and a 50 GB boot disk. OVH lists compute at about
CA$18.31/month and a public IPv4 at about CA$3.15/month before VAT. The 10 GB
Classic Block Storage volume adds about CA$0.64/month, for an estimated
baseline of CA$22.10/month before VAT and backup storage. OVH positions
Discovery instances for test, development, and
sandbox environments. This choice is a single-node, shared-capacity production
deployment with no host or region failover. Record that availability and noisy
neighbor risk as an accepted constraint, and do not load production secrets
until the production security baseline and recovery gates pass. Prices are
pay-as-you-go and may change; check OVH's
[current Canada price list](https://www.ovhcloud.com/en-ca/public-cloud/prices/)
before changing its size or network resources.

This is a single-node MVP host, not a high-availability secrets platform.
The Infisical stack is development-only and reachable through an SSH tunnel.
Keep CIG Infisical and the current AWS bootstrap active until the owned
instance has verified boot-disk encryption, private HTTPS access, independent
encrypted backups, and a successful isolated restore rehearsal. Do not put
production secrets into this instance before those checks pass.

The Terraform lifecycle blocks protect the host, SSH key, and security group
from accidental destruction. The intended routine OVH key should be limited to
the reads, creates, and updates needed in the HASHPASS Public Cloud project,
with no billing, order, project-termination, or delete permission. Use a
separately controlled account-owner break-glass process for intentional
cleanup.
