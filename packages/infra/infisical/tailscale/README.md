# Tailscale private administration path

**Status:** Tailscale 1.106.6 is installed on the workstation and OVH VM. The
workstation node is online, but the intended account and tailnet policy have
not been confirmed. The VM daemon is running and waiting for sign-in. The VM's
Ed25519 host fingerprint was checked against the pinned known-hosts file. The
existing public SSH rule remains in place. No Tailscale port has been opened
in the OVH security group, and no firewall rule has been removed.

Tailscale is a secondary private management path for the Infisical VM. It is
not the backup destination: database and Infisical backups must still go to an
independent encrypted repository and pass a restore rehearsal.

## Identity and policy

Use the Tailscale identity authenticated through the `edcalderon` GitHub
account. Tailscale's GitHub integration authenticates the user to a tailnet;
it does not grant access to the GitHub repository. If this account already
uses a different identity provider for its tailnet, verify the active tailnet
before onboarding. Tailscale does not support migrating a tailnet to or from
GitHub as its identity provider.

Before enrolling the server, inspect the complete current tailnet policy. A
new tailnet with no explicit access policy defaults to allowing all devices to
communicate. Grants are additive, so adding a narrow grant does not reduce
access granted by an existing broad rule. Preserve required existing device
access while replacing any default allow-all policy with explicit least-
privilege rules.

Use a server tag such as `tag:infisical`, owned only by tailnet admins. Permit
administrative client devices to reach that tag on TCP/22 only. Keep the
Infisical service bound to `127.0.0.1:8080`; access its UI through an SSH local
forward over Tailscale. Do not expose PostgreSQL, Redis, or Infisical directly
to the tailnet. Review the resulting policy and its tests in the Tailscale
admin console before connecting the host.

The repository does not store Tailscale auth keys or node keys. Use the
interactive sign-in URL from the VM and authenticate with GitHub as
`edcalderon`, then assign the server tag in the admin console. Tagged servers
may have node-key expiry disabled by default; explicitly review that setting
after tagging. Keep expiry enabled while public SSH remains available and
schedule reauthentication. Do not create a reusable pre-authentication key
for this one-host setup.

## Install and enroll

After the VM SSH host key is verified against the OVH console:

```bash
ansible-playbook -i "$INFISICAL_ANSIBLE_INVENTORY" \
  packages/infra/infisical/ansible/tailscale.yml
```

The playbook installs Tailscale from its signed Debian Bookworm stable APT
repository and starts `tailscaled`. It deliberately does not enroll the node
or change the OVH security group, UFW policy, SSH configuration, or Infisical
bind address.

Connect to the VM through the already verified SSH path and run:

```bash
sudo tailscale up
```

Open the one-time URL printed by Tailscale, sign in with the `edcalderon`
GitHub account, and select the intended tailnet. Confirm the device identity
and apply `tag:infisical` in the admin console. Do not paste the sign-in URL,
node key, or auth key into GitHub, this repository, or chat.

## Verify before relying on it

From a separate operator device that is signed into the same tailnet:

1. Confirm the Infisical VM is online under the intended GitHub identity and
   has only the approved server tag.
2. Confirm a policy-authorized SSH connection to the VM's Tailscale address
   succeeds with the existing operator SSH key.
3. Open the development UI only through a local SSH forward to
   `127.0.0.1:8080`; confirm the public address still cannot reach it.
4. Reboot the VM and repeat the connection check. Check whether the path is
   direct or relayed and confirm the relay path is acceptable for recovery.
5. Retain the OVH console or rescue route as a separate recovery path.

Tailscale's default Linux netfilter mode manages the rules needed for
`tailscale0`; do not open a new public inbound port for this setup. Verify the
actual host firewall and connection after enrollment before changing any
firewall rule.

## Future public SSH reduction

Keep the existing operator `/32` SSH allowlist until all checks above pass
from a separate device, after reboot, and the OVH recovery console is
confirmed. Then a separately reviewed change can remove public TCP/22 from
both the OVH security group and UFW while allowing the private Tailscale path.
Do not close public SSH as part of the initial enrollment.

Tailscale SSH is a possible later enhancement. It needs explicit network and
SSH policy rules and must be tested before changing `sshd` or removing the
public SSH path.

## References

- [Tailscale GitHub identity](https://tailscale.com/docs/integrations/identity/github)
- [Install Tailscale on Linux](https://tailscale.com/docs/install/linux)
- [Tailscale grants and access policy](https://tailscale.com/docs/features/access-control/grants)
- [Tailscale Linux netfilter modes](https://tailscale.com/docs/reference/netfilter-modes)
- [Tailscale stable Debian packages](https://pkgs.tailscale.com/stable/)
