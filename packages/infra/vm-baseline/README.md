# Reusable hardened VM baseline

The current relationship between this service-free baseline, the Infisical
VM, the status VM, and their separate access/recovery states is summarized in
the [self-hosted platform architecture](../../../docs/architecture/self-hosted-secrets-and-status-platform.md).

This package provisions a service-free Debian host and applies the common
HASHPASS host baseline. It does not install Infisical, Docker, databases,
application code, or secrets. A project adds those through a separate service
overlay after the OS baseline passes verification.

**Status:** initial implementation tracked by
[#663](https://github.com/hashpass-tech/hashpass.tech/issues/663). The files
have not been applied to the running Infisical VM or validated on a clean OVH
VM. This is a repeatable Terraform/Ansible blueprint, not a captured golden
image. The running Infisical service remains unchanged.

**Host-key bootstrap status (2026-12-23):** the read-only OVH OAuth service
account is valid, and the OVH CA Public Cloud API accepted its
`getConsoleOutput` request for the status VM. The existing status VM's serial
output does not contain an Ed25519 fingerprint, so the helper refused to
create a `known_hosts` pin. This VM was bootstrapped with the old
`/dev/console`-only output. A replacement using this package's direct
`/dev/ttyS0` fingerprint marker is required for unattended pinning; do not
trust the network scan candidate as a substitute. The service-account check
proves the required read action works, but the OVH IAM page should still be
reviewed to ensure no other policies are attached to that identity. The
reader credential is only for this pinning check and cannot run Terraform.
No separate Terraform service account is present yet. On 2026-12-23, a
read-only plan confirmed the existing SBG5 `d2-8` status VM matches this
configuration; no apply was performed. A local account-admin credential is
temporarily authorized for this setup through the runner's opt-in
`--use-admin-file` mode, which is limited to plan/apply. It requires the
user-owned admin file to be mode `0600`, reads it without printing its
contents, passes credentials through the Terraform process environment, and
refuses Terraform debug logging. Keep this credential out of CI and retire
its local copy after the scoped provisioner is created and verified. Do not
use an account-wide key for routine Terraform. Keep the reader and provisioner
identities separate.

## Supported starting point

- Debian 12 amd64 image on OVH Public Cloud. The OVH adapter requires exact
  active image and flavor names from the selected region.
- Default Discovery profile: `d2-4` (2 vCPU, 4 GB RAM). `flavor_name` is an
  input so a project can choose another catalog flavor without changing the
  baseline. Confirm current availability and price in the OVH console before
  provisioning.
- One boot disk provided by the OVH image. This adapter does not configure an
  encrypted boot volume; do not claim boot-disk encryption from the encrypted
  data-volume feature. Keep OS and SSH host-key data out of scope for
  production secrets until the provider's supported encrypted boot path has
  been designed and restore-tested.
- No application data volume. A service overlay declares its own storage,
  encryption, mount ordering, backup, and restore policy.

The Ansible baseline is provider-neutral after first boot. Only the
`ovh/` Terraform adapter and first-boot cloud-init are provider-specific.

## Inference runtime overlay

The internal inference console uses a separate service overlay at
`ansible/inference-runtime-bootstrap.yml`. Apply it only to the dedicated
inference VM after confirming that `/srv/hashpass-inference` is the mounted
encrypted data volume and that `inference-runner` already exists in the
`docker` group. The playbook installs Docker Engine and Tailscale from their
signed Debian repositories and puts Docker and containerd state on the data
volume. Its Tailscale daemon keeps state in memory; GitHub Actions joins with
OIDC as an ephemeral node and logs out at the end of each deployment. The
operator permission is cleared by this bootstrap and provisioned separately
as a 15-minute sudo-wrapped grant for each deployment. In `ovh-vrack` mode the
playbook stops and disables Tailscale.

Pass `inference_infisical_transport` (`tailscale` or `ovh-vrack`) and its
corresponding address variable through a mode-`0600` local Ansible vars file:
`inference_infisical_tailnet_ip` for Tailscale, or
`inference_infisical_vrack_ip` plus
`inference_infisical_vrack_interface` for vRack. Do not put addresses or credentials
in a tracked inventory. The playbook pins the private Infisical hostname to
the selected address and verifies the result; it does not change public DNS,
the OVH security group, or public web ingress. The GitHub environment's
`INFISICAL_TRANSPORT` and private address must match the host bootstrap mode.

The public dashboard overlay is
`ansible/inference-dashboard-public.yml`. It requires the explicit
`inference_dashboard_public_access_authorized=true` variable, the encrypted
runtime mount, a public Route 53 A record, and the OVH adapter's
`public_tcp_ports = [80, 443]`. Nginx proxies the console to its loopback
port and serves Bifrost at same-origin `/bifrost/` behind an internal auth
subrequest to the console's database-backed global-admin session guard;
Bifrost's own dashboard sign-in remains required. Bifrost stays on its
private Docker network with no host-published port. Nginx stores certificate
private keys on the encrypted volume, renews them with a systemd timer, and
rate-limits QR sign-in requests. The overlay adds only TCP
80/443 to the existing root-owned `hashpass-host-firewall` helper before its
drop rule, then reloads that policy; it preserves the existing SSH restriction.
It does not publish Bifrost or another app port.

The runner operator overlay is `ansible/inference-runner-operator.yml`. It
installs a root-owned helper and permits the runner to call only its fixed
`enable` and `disable` actions. `enable` schedules a root systemd rollback
after 15 minutes; deploy cleanup logs out the ephemeral OIDC node and then
clears the operator grant.

## What the baseline applies

- Debian 12 check and safe package updates during initial configuration.
- Unattended security updates without automatic reboot.
- Key-only OpenSSH, no root login, no agent/tunnel/X11 forwarding, low retry
  count, and an explicit operator allowlist. TCP forwarding is off unless an
  application overlay explicitly supplies an allowlist.
- Persistent host audit rules for account, sudo, SSH, systemd, audit, and
  firewall configuration changes. It does not audit secret reads.
- Conservative kernel/network sysctls and AppArmor service enablement.
- A separate verification play that checks the effective SSH policy, audit
  subsystem, update service, and AppArmor.

The baseline intentionally does not replace provider-edge firewall policy.
The OVH adapter defaults to TCP/22 from the configured operator `/32` and
exposes no web ports. The `temporary-key-only` mode opens TCP/22 from any
IPv4 only for first-boot recovery, while cloud-init disables password,
keyboard-interactive, and root SSH access. Restrict this rule as soon as
the pinned bootstrap succeeds. The `cidr-spa` mode adds UDP/62201 from the
configured `/32` for staged SPA verification. The `spa` mode exposes TCP/22
and UDP/62201 from any IPv4 and must be paired with the active host nftables
gate. If the operator has changing IPs, expect a short key-only bootstrap
window while fwknop is installed and tested; keep an authenticated session
open until the gate is active. The gate cannot be enabled until SPA and an
independent recovery path (OVH console or optional Tailscale) are verified.

## Provision and configure

1. Copy `ovh/terraform.tfvars.example` to the ignored local file
   `config/keys/ovh-vm-baseline.tfvars` and set its mode to `0600`. Set the OVH
   Public Cloud project ID, operator public-key path, current operator IPv4
   `/32`, and desired region, flavor, image, and instance name. Keep API
   credentials in the local Secret Service keyring described below; do not
   put them in Terraform variables, state, or repository files. Keep the
   console-reader account separate from provisioning.
2. Use the baseline's guarded OVH runner with a Terraform OAuth service
   account limited to the intended Public Cloud project. Review the plan. The
   Terraform lifecycle protects the instance from accidental destruction. Do
   not apply `ssh_ingress_mode = "spa"` until the host SPA gate has been
   installed and validated.

   ```bash
   python3 packages/infra/vm-baseline/scripts/terraform-ovh-vm-baseline.py init
   python3 packages/infra/vm-baseline/scripts/terraform-ovh-vm-baseline.py plan
   ```

   Apply only after reviewing the saved plan and confirming the project,
   region, instance name, flavor, and ingress mode. A flavor change on an
   existing protected instance may require a separately planned replacement;
   this adapter will not destroy the current instance automatically.
   For the current status VM's fingerprint-bootstrap replacement, review a
   saved `-replace=ovh_cloud_instance.baseline` plan. It must replace only
   that instance; it must not replace or modify the SSH key or security group.
   Keep the instance destroy guard in source except while producing the
   explicitly authorized replacement plan, then restore the guard before any
   later routine plan.
3. Pin the SSH host key automatically using OVH's authenticated serial-console
   output. Create the read-only OVH service account described in
   [Automated first-contact host-key pinning](#automated-first-contact-host-key-pinning)
   once, then run the helper for each new instance. It compares the Ed25519
   fingerprint emitted during boot with the live public key and writes a
   mode-`0600` `known_hosts` file. It fails closed if OVH output is missing,
   ambiguous, or does not match. Never disable host-key checking to work
   around a mismatch.
4. Prepare a private Ansible vars file outside the repository or under the
   ignored `config/keys/` directory. Set `baseline_operator_user` and
   `baseline_operator_authorized_keys` to the operator account and at least
   one Ed25519/FIDO-SK public key. The OVH cloud-init public key is an initial
   route; the Ansible key check prevents SSH hardening from removing the
   operator's authorized access.
5. Apply and verify the baseline:

   ```bash
   ansible-playbook \
     -i 'vm-baseline-1.example.net,' \
     packages/infra/vm-baseline/ansible/host-baseline.yml \
     --private-key "$HOME/.ssh/hashpass-ovh-ops" \
     --ssh-common-args '-o StrictHostKeyChecking=yes -o UserKnownHostsFile=config/keys/ovh-vm-baseline-known_hosts' \
     --extra-vars @config/keys/vm-baseline-ansible.yml

   ansible-playbook \
     -i 'vm-baseline-1.example.net,' \
     packages/infra/vm-baseline/ansible/verify.yml \
     --private-key "$HOME/.ssh/hashpass-ovh-ops" \
     --ssh-common-args '-o StrictHostKeyChecking=yes -o UserKnownHostsFile=config/keys/ovh-vm-baseline-known_hosts' \
     --extra-vars @config/keys/vm-baseline-ansible.yml
   ```

   Replace the sample host and local paths. The private vars file is ignored
   by Git; keep it mode `0600`. Do not put passwords, SSH private keys, SPA
   keys, or API credentials in it.

6. **Optional:** install Tailscale if a project wants a second private path.
   The status VM's SPA-first SSH route does not require it. If used, install
   Tailscale without storing an auth key in Terraform or Git:

   ```bash
   ansible-playbook \
     -i 'vm-baseline-1.example.net,' \
     packages/infra/vm-baseline/ansible/install-tailscale.yml \
     --private-key "$HOME/.ssh/hashpass-ovh-ops" \
     --ssh-common-args '-o StrictHostKeyChecking=yes -o UserKnownHostsFile=config/keys/ovh-vm-baseline-known_hosts'
   ```

   Enroll the daemon through the approved operator flow, assign a dedicated
   server tag, and grant only the named operator group TCP/22 to that tag.
   Review the complete tailnet policy before publishing it. The playbook
   installs and starts Tailscale but does not enroll the host. This optional
   path does not replace the SPA and OVH recovery checks below.

7. Configure fwknop using an Ansible Vault file held under ignored
   `config/keys/`. It must define `baseline_public_ipv4`, `baseline_host_alias`,
   `baseline_fwknop_key_base64`, and `baseline_fwknop_hmac_key_base64`. First
   change the Terraform mode from `cidr` to `cidr-spa` and apply. This adds
   UDP/62201 only from the current operator `/32`. Keep the host gate off for
   the initial fwknop install:

   ```bash
   ansible-playbook \
     -i 'vm-baseline-1.example.net,' \
     packages/infra/vm-baseline/ansible/ssh-spa.yml \
     --private-key "$HOME/.ssh/hashpass-ovh-ops" \
     --ssh-common-args '-o StrictHostKeyChecking=yes -o UserKnownHostsFile=config/keys/ovh-vm-baseline-known_hosts' \
     --ask-vault-pass \
     --extra-vars @config/keys/vm-baseline-spa.vault.yml
   ```

   Send an authenticated SPA packet and verify the fwknop server accepted it
   without exposing its key values. Open a fresh, host-key-pinned SSH session
   over the SPA grant and verify OVH console recovery is available. Then set
   `baseline_ssh_spa_gate_enabled`, `baseline_ovh_console_recovery_verified`,
   and `baseline_spa_client_verified` to true in the protected vars and rerun
   the playbook. Tailscale is optional; if it is not used, OVH console recovery
   is the independent recovery route. Test that a new public SSH connection
   without SPA is dropped, send SPA, then establish a fresh public SSH session.
   If SPA must work from changing operator IPs, switch Terraform from
   `cidr-spa` to `spa` only after this host gate is active and verified. In
   either SPA mode, nftables drops new public SSH without a time-limited grant.
   `tailscale` mode removes public SSH ingress and is not required for the
   SPA-first path.

8. Run the verification play again after a controlled reboot. Keep one
   authenticated session open while opening a new session over each route.

## SSH and SPA access sequence

For the status VM and other public-service VMs, the planned routine access
path is key-only OpenSSH gated by fwknop SPA. Tailscale is optional. Use
fwknop's encrypted, HMAC-authenticated, replay-resistant single packet
authorization, not a static ordered sequence of open ports. SPA narrows when
SSH can be reached; it does not replace SSH public-key authentication or
OpenSSH host-key verification. See the [fwknop SPA design
notes](https://www.cipherdyne.org/fwknop/docs/faq.html).

### Bootstrap gate

The first OpenSSH connection requires a host identity from a trusted channel.
The helper below obtains that identity from OVH's authenticated serial-console
API and compares it to the live key before writing `known_hosts`. A key
collected from the public IP by `ssh-keyscan` alone is only a candidate and
cannot authenticate the host. The console API is used only for this read-only
identity check; the human OVH console remains an emergency recovery path.

#### Automated first-contact host-key pinning

Create one OVHcloud OAuth service account for the operator bootstrap tool:

1. In OVHcloud Manager, open **Identity and Access Management → Identities →
   Service account**, then choose **Create a service account**.
2. Name it `hashpass-vm-console-reader`. Describe its purpose as read-only
   serial-console fingerprint checks for HASHPASS Public Cloud VMs. Create it
   with the client-credentials flow.
3. Save the displayed **Client ID** and **Client secret** directly in your
   workstation password manager. OVH shows the secret only once; it cannot be
   retrieved later. The client secret is long-lived. A local copy is allowed
   only in `config/keys/ovh-service-account-reader.txt`, with mode `0600`; this
   path is ignored by Git. Never paste it into chat or enter it as a command
   argument.
4. Open **Identity and Access Management → Policies → My policies → Create a
   policy**. Name it `hashpass-vm-console-read`; select the service account
   under **Identities → Service accounts**; choose **Public Cloud** as the
   product type; select only the **HASHPASS** project resource; and add this
   one action manually:
   `publicCloudProject:apiovh:instance/getConsoleOutput`.
5. Review the policy summary before saving: one service-account identity, the
   HASHPASS project only, and one read action. Do not enable **Allow every
   action**, choose a broad managed permission group, add a wildcard, or add
   instance-management actions.

This lets the service account read console output for instances in the
HASHPASS project; it does not grant access to other projects. The helper
reads the protected local credential file, exchanges its long-lived client
secret for a short-lived bearer token, and never needs an interactive console
session, VM password, AWS credential, or Tailscale session. OVH documents [service-account creation and secret
handling](https://docs.ovhcloud.com/en/guides/manage-and-operate/api/manage-service-account)
and the [IAM policy editor](https://docs.ovhcloud.com/en/guides/account-and-service-management/account-information/iam-policy-ui).

Keep the reader service-account secret in the protected local file above and
the workstation's credential manager. The helper reads the file directly; it
does not require secret-bearing shell variables or command arguments. Set
both region flags to the OVH API account region used
for the Public Cloud project, which may differ from the VM's datacenter
region. This HASHPASS project uses OVH's CA API endpoint (`ovh-ca`) even for
the SBG5 status VM, so use `--api-region ca` and `--oauth-region ca` here.
Use `eu` for both flags only when the service account and project are on
OVH's EU API endpoint.

Run this after the instance is ready and before Ansible:

```bash
python3 packages/infra/vm-baseline/scripts/pin-ovh-ssh-host-key.py \
  --api-region ca \
  --oauth-region ca \
  --credentials-file config/keys/ovh-service-account-reader.txt \
  --project-id "$OVH_PUBLIC_CLOUD_PROJECT_ID" \
  --instance-id "$OVH_INSTANCE_ID" \
  --host-ip "$OVH_INSTANCE_IPV4" \
  --known-hosts config/keys/ovh-vm-baseline-known_hosts
```

Create a separate Terraform OAuth service account for provisioning from the
OVH Manager owner session. Do not use the console-reader account or create a
replacement account-admin API key for routine Terraform. Store the account's
client ID and secret in the workstation's Secret Service keyring with these
two commands; each prompts for the value, so do not add a value to the command:

```bash
secret-tool store --label='HASHPASS OVH VM baseline client ID' application hashpass service ovh profile vm-baseline account terraform-provisioner field client-id
secret-tool store --label='HASHPASS OVH VM baseline client secret' application hashpass service ovh profile vm-baseline account terraform-provisioner field client-secret
```

Attach a reviewed policy scoped to the HASHPASS Public Cloud project and only
the Terraform actions required by this VM adapter. The runner reads both
values from Secret Service and supplies them only to the Terraform child
process. See the provider's [OAuth2 configuration
guide](https://registry.terraform.io/providers/ovh/ovh/latest/docs/index).

During the temporary transition only, run the same Terraform runner with
`--use-admin-file` immediately before the Terraform subcommand, for example:

```bash
python3 packages/infra/vm-baseline/scripts/terraform-ovh-vm-baseline.py \
  --use-admin-file plan
```

The admin-file mode is limited to `plan` and `apply`, requires
`config/keys/ovh-admin.txt` to be owned by the current user with mode `0600`,
and never puts credential values in command arguments. Return to the default
keyring mode as soon as the scoped provisioner is ready. Review the plan
before applying. The file is still plaintext on the workstation and the
credential is present in the Terraform child's environment while it runs; this
is a temporary bridge, not a replacement for scoped credentials. Do not open
the file in an IDE, print it, source it, or copy its values into a command.
Use only the guarded runner and remove the file once the Secret Service-backed
provisioner has been verified.

For BHS5, change the region to `ca`. Use the project ID, instance ID, and
public IPv4 from the reviewed Terraform state/output. Use a separate private
`known_hosts` file per VM. The helper fetches the last 10,000 serial-console
lines over HTTPS, keeps them in memory, and does not print or save console
output. The console output may contain other boot diagnostics, so do not
enable HTTP debug logging or redirect the response into a file.

The OVH VM bootstrap writes a marked Ed25519 fingerprint line directly to
`/dev/ttyS0` as well as cloud-init output. OVH's `consoleOutput` API exposes
serial output; sending only to `/dev/console` did not put the status VM's
fingerprint into that API output. The Infisical VM was pinned from an
authenticated console session when it was first provisioned; this automated
helper did not exist then. That is why its initial setup did not require you
to relay a fingerprint in the current session. New instances can be pinned
without that manual exchange.

The helper makes no OVH resource changes. It only requests an OAuth token,
reads one instance's console output, scans the VM's live Ed25519 public key,
compares the fingerprints, and atomically creates a private pin. A mismatch,
missing marked serial output, multiple different console fingerprints, or an
existing different pin stops the process. Review a host-key rotation through
OVH's authenticated console before replacing a pin.

### Provider-independent credential recovery

Routine SSH and SPA recovery must work without AWS, Tailscale, or an OVH API
credential. Generate a unique, passphrase-protected OpenSSH operator key on
the operator workstation. Install only its public half on the VM. Generate a
separate random fwknop AES/HMAC pair for each VM; store the server half in
root-only `/etc/fwknop/access.conf` and the client half in a mode-`0600`
operator file. Keep both away from Terraform state, cloud-init, shell
arguments, history, Ansible output, Git, and issues.

Use `scripts/package-access-bundle.sh` to create the encrypted recovery
archive after the host key is verified. Hold the `.age` archive on at least
two encrypted offline media copies. Keep the age identity separately from the
archives, also protected offline and with a recovery passphrase. A single
workstation copy is not a backup. Do not put the only decryption identity on
the VM or in the same unencrypted bag as the archive. Test that one backup
copy decrypts before relying on it. The archive includes the SSH identity,
pinned host-key entry, fwknop client config, and connection guide; it is not a
server-state backup.

AWS Secrets Manager may hold a separately encrypted convenience copy, but
the offline age bundle is the recovery source and routine SSH must continue
to work when AWS is unavailable. If an AWS copy is enabled, use a separate
per-VM secret, KMS encryption, tightly scoped `GetSecretValue`, and CloudTrail
review. AWS logs the retrieval request without logging the returned value.
Never provision AWS access keys on the OVH VM. See [AWS secret
encryption](https://docs.aws.amazon.com/secretsmanager/latest/userguide/security-encryption.html)
and [GetSecretValue logging and permissions](https://docs.aws.amazon.com/secretsmanager/latest/apireference/API_GetSecretValue.html).

### Provision and harden

1. Keep the current key-only bootstrap ingress until the trusted OVH host-key
   fingerprint is pinned. Do not accept the current network candidate alone.
2. Apply the OS baseline using a pinned SSH connection. Install fwknop with
   separate, random AES and HMAC keys. Keep keys out of Terraform, cloud-init,
   command arguments, and logs. Do not enable the nftables gate yet.
3. For a fixed operator egress address, set `cidr-spa` to permit UDP/62201
   only from that `/32` while retaining key-only TCP/22. For roaming clients,
   use `spa` only with the host nftables gate active; the provider then permits
   the SPA packet and TCP/22, while nftables blocks SSH until fwknop adds a
   source-specific grant for 120 seconds.
4. Verify one authenticated SPA packet and then a new, host-key-pinned,
   public SSH login using the dedicated operator key. Verify OVH console
   recovery. Set `baseline_spa_client_verified` and
   `baseline_ovh_console_recovery_verified`, then enable the host gate. A
   successful status check is insufficient; test that SSH without SPA is
   dropped, a fresh SPA-authorized login succeeds, and access returns after
   reboot.
5. Keep inbound TCP/22 and UDP/62201 at the OVH security group only while the
   host gate and these tests are working. Tailscale can be added as another
   optional route later; no default policy or tailnet login is needed here.

The SPA playbook is enable-only. Setting its gate flag to false does not
remove rules that are already installed. Remove a live gate only through a
separate reviewed recovery procedure while an authenticated session and OVH
console are available.

This access model reduces SSH exposure but is not the strongest possible
network design: it still depends on publicly reachable UDP/62201 and an
OpenSSH service behind the host gate. A management broker such as AWS Systems
Manager can remove inbound management ports, but adds an external control
plane and bootstrap identity, so it is deliberately not part of this
provider-independent fallback. [AWS hybrid activations](https://docs.aws.amazon.com/systems-manager/latest/userguide/activations.html)
and [Session Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html)
remain optional alternatives if those tradeoffs change.

## Encrypted access handoff

`scripts/package-access-bundle.sh` builds an `age`-encrypted archive from a
verified private SSH identity, the pinned host-key file, the private fwknop
client file, and a generated SSH config/guide. It rejects an unknown host key,
an unsafe SSH key mode, an invalid recipient, or a missing input. It stages
plaintext only in `/dev/shm`, writes the final archive under ignored
`config/keys/vm-access/` with mode `0600`, and does not print key material.

Example after SSH, SPA, and host identity are ready:

```bash
AGE_RECIPIENT='age1...operator-public-recipient...' \
  packages/infra/vm-baseline/scripts/package-access-bundle.sh \
  infisical secrets.hashpass.tech debian \
  "$HOME/.ssh/hashpass-ovh-ops" \
  config/keys/ovh-infisical-known_hosts \
  config/keys/infisical-fwknoprc
```

The `age` identity used to decrypt the archive must be held separately by the
recipient and stored offline in a second protected location. The archive is
not a backup of server state. Never commit the archive, the identity, or its
extracted files. This offline archive is the SSH/SPA recovery path when AWS,
Tailscale, DNS, or the local Ansible vars source is unavailable; the OVH host
and network must still be operating for direct SSH to reach it.

If the intended operator does not already have an age identity, generate it
in tmpfs, encrypt the identity file with a recovery passphrase, and keep the
encrypted identity in a separate offline location from the access bundle.
Share only its public recipient:

```bash
umask 077
install -d -m 0700 "$HOME/.config/age"
age_work="$(mktemp -d /dev/shm/hashpass-age-XXXXXX)"
trap 'rm -rf "$age_work"' EXIT
age-keygen -o "$age_work/identity.txt" >/dev/null 2>&1
age-keygen -y "$age_work/identity.txt"
age -p -o "$HOME/.config/age/hashpass-vm-access-identity.age" "$age_work/identity.txt"
chmod 0600 "$HOME/.config/age/hashpass-vm-access-identity.age"
```

Enter and separately record the recovery passphrase in the approved offline
process. Do not send the identity file or its private key. Keep two copies of
the encrypted access archive and one protected copy of the encrypted age
identity, with the recovery passphrase separately stored. The generated
archive remains encrypted to the selected public recipient.

## Service overlays

An overlay is responsible for application-specific dependencies, service
users, encrypted data mounts, secrets, service firewall ports, backup and
restore, health checks, and service-specific SSH forwarding. The existing
Infisical package remains the first overlay candidate: its Docker and
containerd roots belong on the encrypted data mount, and its SSH tunnel must
be explicitly constrained to `127.0.0.1:8080`. Do not move those settings
into the generic baseline.

## Known limits

- Root/boot disk encryption is not configured by this adapter.
- One VM has no host or region failover. Snapshots alone are not an
  independent backup; each service must demonstrate an off-host restore.
- Central audit forwarding and alert delivery need a separately configured
  destination and credentials.
- SPA enrollment, public TLS, DNSSEC, and recovery after reboot must be
  verified per instance. Tailscale is optional and has no required policy
  publication for the SPA-first status VM.
- The encrypted access archive cannot be produced until the operator supplies
  the age public recipient and the instance has verified key, SPA, and host
  identity inputs.
