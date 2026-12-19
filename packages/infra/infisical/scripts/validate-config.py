#!/usr/bin/env python3
"""Fail-closed validation for private Infisical and Restic environment files."""

from __future__ import annotations

import argparse
import base64
import binascii
import ipaddress
import re
import stat
import sys
from pathlib import Path
from urllib.parse import urlparse


def fail(message: str) -> None:
    print(f"Infisical configuration error: {message}", file=sys.stderr)
    raise SystemExit(1)


def read_env(path: Path, label: str) -> dict[str, str]:
    if path.is_symlink():
        fail(f"{label} must be a regular file, not a symlink")
    try:
        metadata = path.stat()
        mode = stat.S_IMODE(metadata.st_mode)
    except OSError:
        fail(f"{label} file is missing or unreadable")
    if not stat.S_ISREG(metadata.st_mode):
        fail(f"{label} must be a regular file")
    if mode & 0o077:
        fail(f"{label} file must not grant group or other access (use chmod 600)")

    values: dict[str, str] = {}
    try:
        lines = path.read_text(encoding="utf-8").splitlines()
    except (OSError, UnicodeError):
        fail(f"{label} file cannot be read as UTF-8")

    for line_number, line in enumerate(lines, start=1):
        candidate = line.strip()
        if not candidate or candidate.startswith("#"):
            continue
        if "=" not in candidate:
            fail(f"{label} line {line_number} must use KEY=VALUE format")
        key, value = candidate.split("=", 1)
        if not re.fullmatch(r"[A-Z][A-Z0-9_]*", key) or not value:
            fail(f"{label} line {line_number} has an invalid key or empty value")
        if key in values:
            fail(f"{label} contains duplicate key {key}")
        if value.startswith(("REPLACE_", "YOUR_")) or "example.invalid" in value:
            fail(f"{label} still contains a placeholder for {key}")
        values[key] = value
    return values


def require(values: dict[str, str], keys: tuple[str, ...], label: str) -> None:
    missing = [key for key in keys if not values.get(key)]
    if missing:
        fail(f"{label} is missing required fields: {', '.join(missing)}")


def validate_image(name: str, value: str) -> None:
    if value.endswith(":latest") or ":latest@" in value:
        fail(f"{name} must use a reviewed version tag or immutable digest, not latest")
    final_component = value.rsplit("/", 1)[-1]
    if "@sha256:" in value:
        digest = value.rsplit("@sha256:", 1)[-1]
        if not re.fullmatch(r"[0-9a-f]{64}", digest):
            fail(f"{name} has an invalid SHA-256 digest")
    elif ":" not in final_component or final_component.endswith(":"):
        fail(f"{name} must include a version tag or immutable digest")


def validate(args: argparse.Namespace) -> None:
    runtime = read_env(args.env_file, ".env")
    disabled_oauth_login_keys = {
        "CLIENT_ID_GOOGLE_LOGIN",
        "CLIENT_SECRET_GOOGLE_LOGIN",
        "CLIENT_ID_GITHUB_LOGIN",
        "CLIENT_SECRET_GITHUB_LOGIN",
    }
    if disabled_oauth_login_keys.intersection(runtime):
        fail(
            "Google and GitHub OAuth login settings are disabled; "
            "remove their keys from .env"
        )

    backup = None
    if not args.development_bootstrap:
        backup = read_env(args.backup_env_file, ".backup.env")

    require(
        runtime,
        (
            "INFISICAL_IMAGE",
            "POSTGRES_IMAGE",
            "REDIS_IMAGE",
            "RESTIC_IMAGE",
            "CADDY_IMAGE",
            "POSTGRES_USER",
            "POSTGRES_DB",
            "POSTGRES_PASSWORD",
            "REDIS_PASSWORD",
            "ENCRYPTION_KEY",
            "AUTH_SECRET",
            "SITE_URL",
            "INFISICAL_EDGE_HOSTNAME",
            "INFISICAL_EDGE_ALLOWED_CIDR",
        ),
        ".env",
    )
    if backup is not None:
        require(
            backup,
            (
                "RESTIC_REPOSITORY",
                "RESTIC_PASSWORD",
                "AWS_ACCESS_KEY_ID",
                "AWS_SECRET_ACCESS_KEY",
                "AWS_DEFAULT_REGION",
            ),
            ".backup.env",
        )

    for key in ("INFISICAL_IMAGE", "POSTGRES_IMAGE", "REDIS_IMAGE", "RESTIC_IMAGE", "CADDY_IMAGE"):
        validate_image(key, runtime[key])

    if runtime["INFISICAL_EDGE_HOSTNAME"] != "secrets.hashpass.tech":
        fail("INFISICAL_EDGE_HOSTNAME must remain secrets.hashpass.tech")
    try:
        edge_network = ipaddress.ip_network(runtime["INFISICAL_EDGE_ALLOWED_CIDR"], strict=True)
    except ValueError:
        fail("INFISICAL_EDGE_ALLOWED_CIDR must be one valid IPv4 /32")
    if edge_network.version != 4 or edge_network.prefixlen != 32:
        fail("INFISICAL_EDGE_ALLOWED_CIDR must be one approved IPv4 /32")

    if not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]{0,62}", runtime["POSTGRES_USER"]):
        fail("POSTGRES_USER must be a simple PostgreSQL identifier")
    if not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]{0,62}", runtime["POSTGRES_DB"]):
        fail("POSTGRES_DB must be a simple PostgreSQL identifier")
    for key in ("POSTGRES_PASSWORD", "REDIS_PASSWORD"):
        if not re.fullmatch(r"[0-9a-fA-F]{64}", runtime[key]):
            fail(f"{key} must be 32 random bytes encoded as 64 hex characters")

    for key in ("ENCRYPTION_KEY", "AUTH_SECRET"):
        try:
            decoded = base64.b64decode(runtime[key], validate=True)
        except (binascii.Error, ValueError):
            fail(f"{key} must be valid base64")
        if len(decoded) != 32:
            fail(f"{key} must decode to exactly 32 random bytes")

    site_url = urlparse(runtime["SITE_URL"])
    is_loopback_site = (
        runtime["SITE_URL"] == "http://localhost:8080"
        and site_url.scheme == "http"
        and site_url.hostname == "localhost"
        and site_url.port == 8080
    )
    if args.development_bootstrap:
        is_https_edge = (
            args.require_edge
            and site_url.scheme == "https"
            and site_url.hostname == runtime["INFISICAL_EDGE_HOSTNAME"]
            and site_url.port is None
            and site_url.path in ("", "/")
            and not site_url.query
            and not site_url.fragment
        )
        if not (is_loopback_site or is_https_edge):
            fail("development bootstrap SITE_URL must be loopback or the approved HTTPS edge")
    elif site_url.scheme != "https" or not site_url.hostname or site_url.username or site_url.password:
        fail("SITE_URL must be an HTTPS URL without embedded credentials")
    elif site_url.hostname != runtime["INFISICAL_EDGE_HOSTNAME"]:
        fail("HTTPS SITE_URL must match INFISICAL_EDGE_HOSTNAME")
    elif not args.require_edge:
        fail("the public Infisical hostname requires the approved TLS edge profile")

    if args.require_edge:
        if not edge_network.network_address.is_global:
            fail("the TLS edge allowlist must be a public operator IPv4 /32")
        if not args.edge_allowed_cidr:
            fail("the TLS edge requires an approved --edge-allowed-cidr")
        if args.edge_allowed_cidr != runtime["INFISICAL_EDGE_ALLOWED_CIDR"]:
            fail("the firewall allowlist and Caddy allowlist must match")
        if is_loopback_site:
            fail("the TLS edge cannot use the loopback SITE_URL")
        if (
            site_url.scheme != "https"
            or site_url.hostname != runtime["INFISICAL_EDGE_HOSTNAME"]
            or site_url.port is not None
            or site_url.path not in ("", "/")
            or site_url.query
            or site_url.fragment
        ):
            fail("the TLS edge requires the root HTTPS hostname without a custom port")

    generated_credentials = [
        runtime["POSTGRES_PASSWORD"],
        runtime["REDIS_PASSWORD"],
        runtime["ENCRYPTION_KEY"],
        runtime["AUTH_SECRET"],
    ]
    if backup is not None:
        if not backup["RESTIC_REPOSITORY"].startswith("s3:"):
            fail("RESTIC_REPOSITORY must use the S3-compatible Restic backend")
        if not re.fullmatch(r"[A-Za-z0-9_-]{40,}", backup["RESTIC_PASSWORD"]):
            fail("RESTIC_PASSWORD must be at least 40 URL-safe random characters")
        for key in ("AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_DEFAULT_REGION"):
            if not backup[key].strip():
                fail(f"{key} must not be empty")
        generated_credentials.extend(
            (
                backup["RESTIC_PASSWORD"],
                backup["AWS_ACCESS_KEY_ID"],
                backup["AWS_SECRET_ACCESS_KEY"],
            )
        )
    if len(generated_credentials) != len(set(generated_credentials)):
        fail("each database, service, encryption, authentication, and backup credential must be unique")

    if args.development_bootstrap:
        print("Infisical development bootstrap checks passed; backups are not configured and no production secrets may be loaded.")
    else:
        print("Infisical configuration checks passed; secret values were not displayed.")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--env-file", type=Path, default=Path(".env"))
    parser.add_argument("--backup-env-file", type=Path, default=Path(".backup.env"))
    parser.add_argument(
        "--require-edge",
        action="store_true",
        help="validate the HTTPS edge hostname and matching operator CIDR allowlist",
    )
    parser.add_argument(
        "--edge-allowed-cidr",
        help="operator IPv4 /32 installed in both OVH/UFW and Caddy",
    )
    parser.add_argument(
        "--development-bootstrap",
        action="store_true",
        help="validate the development bootstrap without backup credentials",
    )
    validate(parser.parse_args())


if __name__ == "__main__":
    main()
