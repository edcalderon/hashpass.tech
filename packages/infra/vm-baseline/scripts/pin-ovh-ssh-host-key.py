#!/usr/bin/env python3
"""Pin a VM's SSH host key against its authenticated OVH serial console."""

from __future__ import annotations

import argparse
import base64
import binascii
import hashlib
import ipaddress
import json
import os
import re
import stat
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen


OAUTH_TOKEN_URLS = {
    "ca": "https://ca.ovh.com/auth/oauth2/token",
    "eu": "https://www.ovh.com/auth/oauth2/token",
}
API_BASE_URLS = {
    "ca": "https://api.ca.ovhcloud.com",
    "eu": "https://api.eu.ovhcloud.com",
}
REPO_ROOT = Path(__file__).resolve().parents[4]
DEFAULT_CREDENTIAL_FILE = REPO_ROOT / "config" / "keys" / "ovh-service-account-reader.txt"
CONSOLE_FINGERPRINT = re.compile(
    r"(?m)^HASHPASS_SSH_HOST_KEY\s+\d+\s+"
    r"SHA256:([A-Za-z0-9+/]{43})\s+[^\r\n]*\(ED25519\)\s*$"
)
MAX_RESPONSE_BYTES = 5 * 1024 * 1024


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description=(
            "Compare the VM's live Ed25519 key with the key fingerprint emitted "
            "to its OVH serial console, then create a private known_hosts pin."
        )
    )
    parser.add_argument("--api-region", choices=sorted(API_BASE_URLS), required=True)
    parser.add_argument(
        "--oauth-region",
        choices=sorted(OAUTH_TOKEN_URLS),
        required=True,
        help="OVH account region where this OAuth service account was created",
    )
    parser.add_argument(
        "--credentials-file",
        type=Path,
        default=DEFAULT_CREDENTIAL_FILE,
        help="Private four-line OAuth service-account file (default: ignored local reader file)",
    )
    parser.add_argument("--project-id", required=True)
    parser.add_argument("--instance-id", required=True)
    parser.add_argument("--host-ip", required=True, help="Public IPv4 used for SSH")
    parser.add_argument("--known-hosts", required=True, type=Path)
    return parser.parse_args()


def read_json_response(request: Request, *, limit: int = MAX_RESPONSE_BYTES) -> dict:
    try:
        with urlopen(request, timeout=20) as response:
            if response.status != 200:
                raise RuntimeError(f"OVH request returned HTTP {response.status}.")
            body = response.read(limit + 1)
    except HTTPError as exc:
        raise RuntimeError(f"OVH request returned HTTP {exc.code}.") from None
    except (URLError, TimeoutError, OSError):
        raise RuntimeError("Could not complete the authenticated OVH request.") from None

    if len(body) > limit:
        raise RuntimeError("OVH returned more data than the configured response limit.")
    try:
        payload = json.loads(body)
    except (json.JSONDecodeError, UnicodeDecodeError):
        raise RuntimeError("OVH returned an invalid JSON response.") from None
    if not isinstance(payload, dict):
        raise RuntimeError("OVH returned an unexpected response shape.")
    return payload


def read_service_account(path: Path) -> tuple[str, str]:
    flags = os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0)
    try:
        file_descriptor = os.open(path, flags)
    except OSError:
        raise RuntimeError("Could not securely open the OVH service-account file.") from None

    try:
        metadata = os.fstat(file_descriptor)
        if not stat.S_ISREG(metadata.st_mode):
            raise RuntimeError("The OVH service-account file must be a regular file.")
        if metadata.st_uid != os.geteuid():
            raise RuntimeError("The OVH service-account file must be owned by this user.")
        if stat.S_IMODE(metadata.st_mode) != 0o600:
            raise RuntimeError("Set the OVH service-account file permissions to 0600.")
        with os.fdopen(file_descriptor, "r", encoding="utf-8") as credential_file:
            file_descriptor = -1
            lines = credential_file.read().splitlines()
    except (OSError, UnicodeDecodeError):
        raise RuntimeError("Could not read the OVH service-account file.") from None
    finally:
        if file_descriptor >= 0:
            os.close(file_descriptor)

    if (
        len(lines) != 4
        or lines[0].strip().lower() != "client id"
        or lines[2].strip().lower() != "client secret"
    ):
        raise RuntimeError("The OVH service-account file has an unexpected format.")
    client_id, client_secret = lines[1].strip(), lines[3].strip()
    if not client_id or not client_secret:
        raise RuntimeError("The OVH service-account file is incomplete.")
    return client_id, client_secret


def get_access_token(oauth_region: str, credentials_file: Path) -> str:
    client_id, client_secret = read_service_account(credentials_file)

    token_url = OAUTH_TOKEN_URLS[oauth_region]
    body = urlencode(
        {
            "grant_type": "client_credentials",
            "client_id": client_id,
            "client_secret": client_secret,
            "scope": "all",
        }
    ).encode("utf-8")
    request = Request(
        token_url,
        data=body,
        headers={
            "Accept": "application/json",
            "Content-Type": "application/x-www-form-urlencoded",
        },
        method="POST",
    )
    payload = read_json_response(request, limit=64 * 1024)
    token = payload.get("access_token")
    if not isinstance(token, str) or not token:
        raise RuntimeError("OVH did not return a bearer access token.")
    return token


def get_console_output(region: str, project_id: str, instance_id: str, token: str) -> str:
    api_base = API_BASE_URLS[region]
    endpoint = (
        f"{api_base}/v2/publicCloud/project/{quote(project_id, safe='')}"
        f"/compute/instance/{quote(instance_id, safe='')}/consoleOutput?length=10000"
    )
    request = Request(
        endpoint,
        headers={"Accept": "application/json", "Authorization": f"Bearer {token}"},
        method="GET",
    )
    payload = read_json_response(request)
    output = payload.get("output")
    if not isinstance(output, str):
        raise RuntimeError("OVH returned no serial console output for this instance.")
    return output


def fingerprint_from_console(output: str) -> str:
    fingerprints = set(CONSOLE_FINGERPRINT.findall(output))
    if len(fingerprints) != 1:
        raise RuntimeError(
            "Expected exactly one Ed25519 fingerprint in the OVH console output; refusing to pin."
        )
    return next(iter(fingerprints))


def fingerprint_from_key_blob(encoded_blob: str) -> str:
    try:
        blob = base64.b64decode(encoded_blob, validate=True)
    except (binascii.Error, ValueError):
        raise RuntimeError("ssh-keyscan returned a malformed SSH key.") from None
    if len(blob) < 4:
        raise RuntimeError("ssh-keyscan returned a truncated SSH key.")
    algorithm_size = int.from_bytes(blob[:4], "big")
    if algorithm_size <= 0 or len(blob) < 4 + algorithm_size:
        raise RuntimeError("ssh-keyscan returned a malformed SSH key type.")
    if blob[4 : 4 + algorithm_size] != b"ssh-ed25519":
        raise RuntimeError("ssh-keyscan returned a key other than Ed25519.")
    digest = base64.b64encode(hashlib.sha256(blob).digest()).decode("ascii").rstrip("=")
    return digest


def scan_ed25519_host_key(host_ip: str) -> tuple[str, str]:
    try:
        result = subprocess.run(
            ["ssh-keyscan", "-4", "-T", "8", "-t", "ed25519", host_ip],
            check=False,
            capture_output=True,
            env={"PATH": os.defpath, "LC_ALL": "C"},
            text=True,
            timeout=12,
        )
    except (FileNotFoundError, subprocess.TimeoutExpired):
        raise RuntimeError("ssh-keyscan is unavailable or timed out.") from None
    if result.returncode != 0:
        raise RuntimeError("Could not retrieve the VM's live Ed25519 SSH host key.")

    keys: dict[str, str] = {}
    for line in result.stdout.splitlines():
        fields = line.split()
        if len(fields) != 3 or fields[1] != "ssh-ed25519":
            continue
        fingerprint = fingerprint_from_key_blob(fields[2])
        keys[fingerprint] = fields[2]
    if len(keys) != 1:
        raise RuntimeError(
            "Expected exactly one unique live Ed25519 host key; refusing to pin."
        )
    fingerprint, key_blob = next(iter(keys.items()))
    return fingerprint, f"{host_ip} ssh-ed25519 {key_blob}\n"


def write_known_hosts(path: Path, entry: str) -> None:
    if not path.parent.is_dir():
        raise RuntimeError("The known_hosts parent directory must already exist.")
    if path.is_symlink():
        raise RuntimeError("Refusing to write through a known_hosts symlink.")

    try:
        mode = stat.S_IMODE(path.lstat().st_mode)
    except FileNotFoundError:
        mode = None
    except OSError:
        raise RuntimeError("Could not inspect the known_hosts file.") from None

    if mode is not None:
        if not stat.S_ISREG(path.lstat().st_mode):
            raise RuntimeError("The known_hosts destination must be a regular file.")
        if mode & 0o077:
            raise RuntimeError("Set the existing known_hosts file permissions to 0600 first.")
        try:
            existing = path.read_text(encoding="ascii")
        except (OSError, UnicodeDecodeError):
            raise RuntimeError("Could not read the existing known_hosts file.") from None
        if existing == entry:
            return
        raise RuntimeError(
            "The known_hosts destination already exists with different contents; "
            "review host-key rotation before changing it."
        )

    temp_path: Path | None = None
    try:
        file_descriptor, temp_name = tempfile.mkstemp(
            prefix=f".{path.name}.", dir=path.parent
        )
        temp_path = Path(temp_name)
        os.fchmod(file_descriptor, 0o600)
        with os.fdopen(file_descriptor, "w", encoding="ascii") as output:
            output.write(entry)
            output.flush()
            os.fsync(output.fileno())
        # Linking is atomic and fails if another process created the destination.
        os.link(temp_path, path)
        directory_fd = os.open(path.parent, os.O_RDONLY | getattr(os, "O_DIRECTORY", 0))
        try:
            os.fsync(directory_fd)
        finally:
            os.close(directory_fd)
    except FileExistsError:
        raise RuntimeError("The known_hosts destination appeared during pinning; rerun to verify it.") from None
    except OSError:
        raise RuntimeError("Could not atomically write the private known_hosts pin.") from None
    finally:
        if temp_path is not None:
            try:
                temp_path.unlink(missing_ok=True)
            except OSError:
                pass


def main() -> int:
    args = parse_args()
    try:
        host_ip = str(ipaddress.IPv4Address(args.host_ip))
        if not args.project_id.strip() or not args.instance_id.strip():
            raise RuntimeError("OVH project and instance identifiers cannot be empty.")
        token = get_access_token(args.oauth_region, args.credentials_file)
        console_output = get_console_output(
            args.api_region, args.project_id, args.instance_id, token
        )
        trusted_fingerprint = fingerprint_from_console(console_output)
        live_fingerprint, host_entry = scan_ed25519_host_key(host_ip)
        if live_fingerprint != trusted_fingerprint:
            raise RuntimeError(
                "The live SSH key does not match the OVH-authenticated console; refusing to pin."
            )
        write_known_hosts(args.known_hosts, host_entry)
    except (RuntimeError, ipaddress.AddressValueError) as exc:
        print(f"Host-key pinning failed: {exc}", file=sys.stderr)
        return 1

    print(f"Verified the OVH console host key and pinned it in {args.known_hosts}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
