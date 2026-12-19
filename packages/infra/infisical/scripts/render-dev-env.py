#!/usr/bin/env python3
"""Materialize dev-only Infisical runtime settings from AWS into a private file."""

from __future__ import annotations

import argparse
import base64
import binascii
import ipaddress
import json
import os
import re
import stat
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.parse import urlparse


REPO_ROOT = Path(__file__).resolve().parents[4]
KEY_DIR = REPO_ROOT / "config" / "keys"
EXAMPLE_FILE = REPO_ROOT / "packages" / "infra" / "infisical" / ".env.example"
OUTPUT_FILE = KEY_DIR / "infisical-development.env"
TMPFS_OUTPUT_FILE = Path("/dev/shm/hashpass-infisical-development.env")
SECRET_NAME = "hashpass/infisical/dev/server-bootstrap"
AWS_PROFILE = "hashpass"
AWS_REGION = "us-east-2"


def fail(message: str) -> None:
    print(f"Infisical dev environment error: {message}", file=sys.stderr)
    raise SystemExit(1)


def aws(*args: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        ["aws", *args, "--profile", AWS_PROFILE, "--region", AWS_REGION, "--output", "json"],
        capture_output=True,
        text=True,
        check=False,
    )


def get_expected_account_id() -> str:
    expected = os.environ.get("AWS_TARGET_ACCOUNT_ID") or os.environ.get("EXPECTED_AWS_ACCOUNT_ID")
    if not expected or not re.fullmatch(r"\d{12}", expected):
        fail("load the private AWS_TARGET_ACCOUNT_ID before reading the bootstrap secret")
    identity = subprocess.run(
        ["aws", "sts", "get-caller-identity", "--profile", AWS_PROFILE, "--query", "Account", "--output", "text"],
        capture_output=True,
        text=True,
        check=False,
    )
    if identity.returncode or identity.stdout.strip() != expected:
        fail("the hashpass profile does not match the expected AWS account")
    return expected


def read_example() -> dict[str, str]:
    values: dict[str, str] = {}
    for line in EXAMPLE_FILE.read_text(encoding="utf-8").splitlines():
        candidate = line.strip()
        if candidate and not candidate.startswith("#") and "=" in candidate:
            key, value = candidate.split("=", 1)
            values[key] = value
    required = (
        "INFISICAL_IMAGE",
        "POSTGRES_IMAGE",
        "REDIS_IMAGE",
        "RESTIC_IMAGE",
        "CADDY_IMAGE",
        "POSTGRES_USER",
        "POSTGRES_DB",
        "INFISICAL_EDGE_HOSTNAME",
        "INFISICAL_EDGE_ALLOWED_CIDR",
    )
    if any(not values.get(key) for key in required):
        fail("the reviewed image pins or database names are missing from .env.example")
    if any(
        "@sha256:" not in values[key]
        for key in ("INFISICAL_IMAGE", "POSTGRES_IMAGE", "REDIS_IMAGE", "RESTIC_IMAGE", "CADDY_IMAGE")
    ):
        fail("all images must remain pinned by immutable digest")
    return values


def validate_secret(values: object) -> dict[str, str]:
    required = ("ENCRYPTION_KEY", "AUTH_SECRET", "POSTGRES_PASSWORD", "REDIS_PASSWORD", "RESTIC_PASSWORD")
    if not isinstance(values, dict) or any(not isinstance(values.get(key), str) or not values[key] for key in required):
        fail("the development bootstrap secret is missing required fields")
    for key in ("ENCRYPTION_KEY", "AUTH_SECRET"):
        try:
            decoded = base64.b64decode(values[key], validate=True)
        except (ValueError, binascii.Error):
            fail(f"the development bootstrap secret contains an invalid {key}")
        if len(decoded) != 32:
            fail(f"the development bootstrap {key} must be 256 bits")
    for key in ("POSTGRES_PASSWORD", "REDIS_PASSWORD"):
        if not re.fullmatch(r"[0-9a-fA-F]{64}", values[key]):
            fail(f"the development bootstrap {key} must be 32 random bytes in hex")
    if len(values["RESTIC_PASSWORD"]) < 40:
        fail("the development bootstrap Restic password is too short")
    if len({values[key] for key in required}) != len(required):
        fail("bootstrap credentials must all be unique")
    return {key: values[key] for key in required}


def check_output_location(output_file: Path) -> None:
    if output_file.is_symlink():
        fail("the output path must not be a symlink")
    if output_file.parent == KEY_DIR:
        if KEY_DIR.is_symlink() or not KEY_DIR.is_dir():
            fail("config/keys must be a real private directory")
        if stat.S_IMODE(KEY_DIR.stat().st_mode) & 0o077:
            fail("config/keys must not grant group or other access")
    elif output_file.parent == TMPFS_OUTPUT_FILE.parent:
        mount = subprocess.run(
            ["findmnt", "-n", "-o", "FSTYPE", "--target", str(output_file.parent)],
            capture_output=True,
            text=True,
            check=False,
        )
        if mount.returncode or mount.stdout.strip() != "tmpfs":
            fail("the /dev/shm output location must be backed by tmpfs")
    else:
        fail("output must be in config/keys or /dev/shm")


def render(site_url: str, dev_loopback: bool, edge_allowed_cidr: str | None, output_file: Path) -> None:
    parsed = urlparse(site_url)
    is_loopback_dev_url = (
        parsed.scheme == "http"
        and parsed.hostname == "localhost"
        and parsed.port == 8080
        and parsed.path in ("", "/")
        and not parsed.query
        and not parsed.fragment
        and not parsed.username
        and not parsed.password
    )
    if dev_loopback:
        if not is_loopback_dev_url:
            fail("--dev-loopback is limited to http://localhost:8080")
        if edge_allowed_cidr:
            fail("--edge-allowed-cidr cannot be used with --dev-loopback")
    elif parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password:
        fail("--site-url must be an approved HTTPS hostname without embedded credentials")

    example = read_example()
    if not dev_loopback:
        if parsed.hostname != example["INFISICAL_EDGE_HOSTNAME"]:
            fail("HTTPS SITE_URL must match INFISICAL_EDGE_HOSTNAME")
        if not edge_allowed_cidr:
            fail("set --edge-allowed-cidr to the approved operator IPv4 /32 before enabling the TLS edge")
    if edge_allowed_cidr:
        try:
            network = ipaddress.ip_network(edge_allowed_cidr, strict=True)
        except ValueError:
            fail("--edge-allowed-cidr must be a valid IPv4 network")
        if network.version != 4 or network.prefixlen != 32:
            fail("--edge-allowed-cidr must be one approved IPv4 /32")
        if not network.network_address.is_global:
            fail("--edge-allowed-cidr must be a public operator IPv4 /32")
    check_output_location(output_file)
    if output_file.exists() or output_file.is_symlink():
        fail("the development env file already exists; move it securely before regenerating")

    get_expected_account_id()
    response = aws("secretsmanager", "get-secret-value", "--secret-id", SECRET_NAME, "--version-stage", "AWSCURRENT")
    if response.returncode:
        fail("AWS Secrets Manager could not return the development bootstrap secret")
    try:
        secret_string = json.loads(response.stdout).get("SecretString", "")
        bootstrap = validate_secret(json.loads(secret_string))
    except (json.JSONDecodeError, AttributeError, TypeError):
        fail("AWS returned an invalid development bootstrap document")

    output = {
        **{
            key: example[key]
            for key in (
                "INFISICAL_IMAGE",
                "POSTGRES_IMAGE",
                "REDIS_IMAGE",
                "RESTIC_IMAGE",
                "CADDY_IMAGE",
                "POSTGRES_USER",
                "POSTGRES_DB",
            )
        },
        **{key: bootstrap[key] for key in ("POSTGRES_PASSWORD", "REDIS_PASSWORD", "ENCRYPTION_KEY", "AUTH_SECRET")},
        "SITE_URL": site_url.rstrip("/"),
        "INFISICAL_PORT": example.get("INFISICAL_PORT", "8080"),
        "INFISICAL_EDGE_HOSTNAME": example["INFISICAL_EDGE_HOSTNAME"],
        "INFISICAL_EDGE_ALLOWED_CIDR": edge_allowed_cidr or example["INFISICAL_EDGE_ALLOWED_CIDR"],
    }
    contents = "# Generated from the development-only AWS bootstrap secret. Do not commit.\n"
    contents += "".join(f"{key}={value}\n" for key, value in output.items())

    fd, temporary_path = tempfile.mkstemp(prefix=".infisical-development-", dir=output_file.parent)
    try:
        os.fchmod(fd, 0o600)
        with os.fdopen(fd, "w", encoding="utf-8") as file:
            file.write(contents)
            file.flush()
            os.fsync(file.fileno())
        os.replace(temporary_path, output_file)
    finally:
        try:
            os.unlink(temporary_path)
        except FileNotFoundError:
            pass

    print("development_env_file_written=yes mode=0600 values_not_printed")
    if output_file.is_relative_to(REPO_ROOT):
        print(f"path={output_file.relative_to(REPO_ROOT)}")
    else:
        print(f"path={output_file}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site-url", required=True, help="approved HTTPS hostname or the explicit development loopback URL")
    parser.add_argument(
        "--dev-loopback",
        action="store_true",
        help="allow http://localhost:8080 for access through an authenticated SSH tunnel only",
    )
    parser.add_argument(
        "--edge-allowed-cidr",
        help="operator's approved IPv4 /32; required for the secrets.hashpass.tech HTTPS edge",
    )
    parser.add_argument(
        "--output-file",
        type=Path,
        default=TMPFS_OUTPUT_FILE,
        help="private output in /dev/shm (default) or config/keys",
    )
    args = parser.parse_args()
    render(args.site_url, args.dev_loopback, args.edge_allowed_cidr, args.output_file)


if __name__ == "__main__":
    main()
