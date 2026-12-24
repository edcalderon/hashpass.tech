# HASHPASS status and monitoring overlay

The cross-service VM placement, operator-access model, and open security gates
are recorded in the [self-hosted platform architecture](../../../docs/architecture/self-hosted-secrets-and-status-platform.md).

This service overlay runs on the dedicated Debian 12 OVH status VM. It keeps
the public status view separate from the private Zabbix administration UI.

## Current deployment target (2026-12-23)

- OVH Public Cloud SBG5, `d2-8`, Debian 12.
- Host: `hashpass-status-sbg5-01`, IPv4 `147.135.224.248`.
- A 50 GiB OVH LUKS-encrypted data volume holds both Docker's data root and
  containerd's persistent root. The stale runtime copies were removed from the
  boot disk after the move was checked. The OS boot disk's at-rest encryption
  remains unverified.
- Gatus is public at `https://status.hashpass.tech` through Caddy-managed
  HTTPS. The A record resolves through the authoritative zone and public
  resolvers; an external request returned HTTP 200 with certificate and
  hostname verification passing, including after the reboot rehearsal.
- Zabbix UI is bound to `127.0.0.1:8080`; access it through a host-key-pinned
  SSH tunnel. It is not part of the public status page.
- Zabbix 8.0.1 LTS, PostgreSQL 17.12 Alpine, Gatus 5.38.0, and Caddy 2.11
  Alpine are used. Refresh image pins through a reviewed update before
  deployment.
- The deployed Gatus configuration checks the production and development
  websites and APIs, Club, Companion preview, Lukas landing, Plane, and the MCP
  gateway every minute. BSL is excluded. All nine checks returned HTTP 200
  after the Gatus container was recreated with the new configuration.
- The mission dashboard source and mobile app source point to
  `https://status.hashpass.tech` as the public status page.
- Gatus document title, header, dashboard heading, description, logo link, and
  favicon point to HASHPASS branding. Gatus 5.38.0 supports these UI settings;
  `ui.logo` appears alongside the Gatus logo on the OIDC login page. The public
  status service does not use OIDC. Custom CSS branding is not used until its
  selectors are verified against the deployed UI.
- The documented Zabbix bootstrap password has been replaced. Its generated
  password is stored as a root-only file on the OVH-encrypted data volume at
  `/srv/hashpass-status/runtime/zabbix-admin-password`.
- Docker and containerd now both use the encrypted volume. Their systemd units
  require `/srv/hashpass-status` to be mounted first. A controlled reboot
  recovered all five containers; the Gatus endpoint, private Zabbix frontend,
  Zabbix API, DNS, and public HTTPS check passed afterward. The Postgres
  password was rotated during this migration and remains in the root-only
  `/srv/hashpass-status/runtime/runtime.env` file.

## Deploy

Use the VM baseline's pinned SSH key and host-key file. The data device is
looked up through its OVH volume serial, formatted only if blank, and mounted
with `noatime,nodev,nosuid`. Unknown existing filesystems fail closed.

```bash
uv tool run --from ansible-core==2.21.7 ansible-playbook \
  -i '147.135.224.248,' \
  -u debian \
  packages/infra/status/ansible/deploy.yml \
  --private-key "$HOME/.ssh/hashpass-ovh-ops" \
  --ssh-common-args '-o StrictHostKeyChecking=yes -o UserKnownHostsFile=config/keys/ovh-status-known_hosts'
```

The playbook installs Docker from Docker's signed Debian repository, copies
existing Docker and containerd state to the encrypted volume while both
runtimes are stopped, and configures systemd to wait for that mount at boot.
It removes old `/var/lib/docker` and `/var/lib/containerd` copies only after
confirming the new roots and database-backed Zabbix API. It creates the
database password once on the encrypted volume with root-only permissions and
starts the stack. It does not publish Zabbix, PostgreSQL, or monitoring-agent
ports.

After deployment, run the administrator-password rotation helper once:

```bash
python3 packages/infra/status/scripts/rotate-zabbix-admin.py
```

The helper checks the encrypted mount and existing password file as root, then
uses exclusive file creation. It refuses to overwrite an existing password;
inspect the current Zabbix and stored-password state before any recovery action.

Retrieve the generated password directly into the operator's terminal when
needed. Do not paste it into chat or a ticket:

```bash
ssh -i "$HOME/.ssh/hashpass-ovh-ops" \
  -o IdentitiesOnly=yes \
  -o StrictHostKeyChecking=yes \
  -o UserKnownHostsFile=config/keys/ovh-status-known_hosts \
  debian@147.135.224.248 \
  'sudo -n cat /srv/hashpass-status/runtime/zabbix-admin-password'
```

The provider security group must allow public TCP/80 and TCP/443 for Caddy.
The existing public TCP/22 bootstrap rule is still present until the separate
SPA access gate is installed and verified. Keep host-key checking enabled.

## Public and private access

Gatus presents HTTP availability checks for public websites, APIs, and the
listed platform surfaces. It does not publish secret-store status. Caddy obtains and renews the
`status.hashpass.tech` certificate using public DNS and ports 80/443.
The mobile web status card opens this site in a new browser context because
Caddy sends `X-Frame-Options: DENY`; native mobile opens the status page in its
WebView or the system browser.

Zabbix UI stays bound to loopback. From the operator workstation:

```bash
ssh -i "$HOME/.ssh/hashpass-ovh-ops" \
  -o IdentitiesOnly=yes \
  -o StrictHostKeyChecking=yes \
  -o UserKnownHostsFile=config/keys/ovh-status-known_hosts \
  -L 8080:127.0.0.1:8080 \
  debian@147.135.224.248
```

Then open `http://127.0.0.1:8080/` and use the rotated administrator password.
Do not publish or forward the Zabbix frontend through Caddy.

## Remaining production work

- Verify boot-disk encryption in OVH and add it to the host baseline if
  supported. The separate data volume is encrypted; the boot disk has not been
  confirmed encrypted.
- Replace the temporary public TCP/22 rule with the tested fwknop SPA path and
  an independent OVH-console recovery procedure. Keep the current rule until
  both routes have passed after reboot. The Tailscale route remains optional.
- Create off-VM encrypted backups and rehearse an isolated restore.
- Configure Zabbix host/agent enrolment, notification delivery, and alert
  forwarding. The first overlay starts Zabbix without opening its UI publicly.
- This single VM is not highly available.
