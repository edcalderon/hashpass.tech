#!/usr/bin/env python3
"""Rotate the private Zabbix bootstrap admin password without printing it."""

from __future__ import annotations

import json
import secrets
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path


ROOT = Path(__file__).resolve().parents[4]
SSH_KEY = Path.home() / ".ssh" / "hashpass-ovh-ops"
KNOWN_HOSTS = ROOT / "config" / "keys" / "ovh-status-known_hosts"
SSH_HOST = "147.135.224.248"
SSH_USER = "debian"
API_URL = "http://127.0.0.1:{port}/api_jsonrpc.php"
REMOTE_SECRET_PATH = "/srv/hashpass-status/runtime/zabbix-admin-password"


def fail(message: str) -> None:
    print(message, file=sys.stderr)
    raise SystemExit(1)


def api_request(port: int, method: str, params: dict, token: str | None = None):
    body = {"jsonrpc": "2.0", "method": method, "params": params, "id": 1}
    headers = {"Content-Type": "application/json-rpc"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    request = urllib.request.Request(
        API_URL.format(port=port),
        data=json.dumps(body).encode(),
        headers=headers,
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=8) as response:
            result = json.loads(response.read())
    except (OSError, urllib.error.URLError, json.JSONDecodeError):
        return None
    if "error" in result:
        return None
    return result.get("result")


def main() -> None:
    if not SSH_KEY.is_file() or SSH_KEY.is_symlink() or not KNOWN_HOSTS.is_file() or KNOWN_HOSTS.is_symlink():
        fail("pinned_ssh_material=missing_or_unsafe")

    ssh_args = [
        "ssh",
        "-i",
        str(SSH_KEY),
        "-o",
        "IdentitiesOnly=yes",
        "-o",
        "StrictHostKeyChecking=yes",
        "-o",
        f"UserKnownHostsFile={KNOWN_HOSTS}",
        "-o",
        "ConnectTimeout=8",
        f"{SSH_USER}@{SSH_HOST}",
    ]
    probe = subprocess.run(
        [
            *ssh_args,
            "sudo -n sh -ec 'mountpoint -q /srv/hashpass-status; test ! -e \"$1\"' sh "
            f"{REMOTE_SECRET_PATH}",
        ],
        stdin=subprocess.DEVNULL,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        timeout=12,
    )
    if probe.returncode != 0:
        fail("encrypted_secret_target=unavailable_or_already_exists")

    password = secrets.token_urlsafe(48)
    saved = subprocess.run(
        [
            *ssh_args,
            "sudo -n sh -ec 'mountpoint -q /srv/hashpass-status; umask 077; set -C; "
            "cat > \"$1\"; chown root:root \"$1\"; chmod 0600 \"$1\"' sh "
            f"{REMOTE_SECRET_PATH}",
        ],
        input=(password + "\n").encode(),
        capture_output=True,
        timeout=12,
    )
    if saved.returncode != 0:
        fail("encrypted_volume_secret_write=failed; zabbix_password_unchanged")

    with socket.socket() as listener:
        listener.bind(("127.0.0.1", 0))
        port = listener.getsockname()[1]

    ssh = subprocess.Popen(
        [
            "ssh",
            "-i",
            str(SSH_KEY),
            "-o",
            "IdentitiesOnly=yes",
            "-o",
            "StrictHostKeyChecking=yes",
            "-o",
            f"UserKnownHostsFile={KNOWN_HOSTS}",
            "-o",
            "ExitOnForwardFailure=yes",
            "-o",
            "ConnectTimeout=8",
            "-N",
            "-L",
            f"127.0.0.1:{port}:127.0.0.1:8080",
            f"{SSH_USER}@{SSH_HOST}",
        ],
        stdin=subprocess.DEVNULL,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        ready = False
        for _ in range(40):
            if ssh.poll() is not None:
                fail("ssh_tunnel=failed; generated_password_saved_on_encrypted_volume")
            try:
                with socket.create_connection(("127.0.0.1", port), timeout=0.5):
                    ready = True
                    break
            except OSError:
                time.sleep(0.25)
        if not ready:
            fail("ssh_tunnel=timeout; generated_password_saved_on_encrypted_volume")

        token = api_request(port, "user.login", {"username": "Admin", "password": "zabbix"})
        if not isinstance(token, str) or not token:
            fail("zabbix_bootstrap_login=failed; generated_password_saved_on_encrypted_volume")

        updated = api_request(
            port,
            "user.update",
            {"userid": "1", "passwd": password, "current_passwd": "zabbix"},
            token,
        )
        if not isinstance(updated, dict) or "1" not in [str(x) for x in updated.get("userids", [])]:
            fail("zabbix_admin_rotation=failed; generated_password_saved_on_encrypted_volume")

        verification = api_request(
            port, "user.login", {"username": "Admin", "password": password}
        )
        if not isinstance(verification, str) or not verification:
            fail("zabbix_admin_rotation=unverified; generated_password_saved_on_encrypted_volume")
        api_request(port, "user.logout", {}, verification)
        api_request(port, "user.logout", {}, token)
    finally:
        ssh.terminate()
        try:
            ssh.wait(timeout=3)
        except subprocess.TimeoutExpired:
            ssh.kill()
            ssh.wait(timeout=3)

    print("zabbix_admin_rotation=verified")
    print("password_storage=OVH_encrypted_status_volume")
    print("password_file_mode=0600_root_only")


if __name__ == "__main__":
    main()
