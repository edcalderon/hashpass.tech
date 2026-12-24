# hashpass-infisical-backups

Private S3 storage for client-side encrypted Restic snapshots of the owned
Infisical development instance. The bucket uses TLS-only access, S3-managed
AES-256 encryption, versioning, blocked public access, and 90-day noncurrent
version retention. Restic itself encrypts snapshot content before upload.

The stack creates no IAM users or long-lived access keys. It creates a
one-hour role trusted by the exact IAM user in the guarded `hashpass` profile;
the role can list, read, write, and prune only objects under the
`infisical-dev/` prefix. `scripts/operator-backup.sh` assumes this role on the
operator workstation and never installs AWS credentials on the VM. The VM
backup timer remains disabled until a separately scoped unattended identity
and scheduler exist. GitHub Actions should later use AWS OIDC and a separately
configured ephemeral Tailscale identity; it must not use an IAM access key or
the human SSH private key.

The existing database backup buckets have Governance Object Lock and are not
used here because the Infisical Restic job runs `forget --prune`. Keep Restic's
primary retention policy in the operator script; this bucket's lifecycle only
expires old S3 object versions after 90 days. The bucket is in the same AWS
account as the Restic password secret and is not an immutable or
provider-independent recovery copy.

Terraform state is stored in the encrypted `hashpass-tfstate` bucket under
`self-hosted/infisical-backups/terraform.tfstate` with the shared DynamoDB
lock table. The state contains infrastructure metadata only, no backup
password or credential.
