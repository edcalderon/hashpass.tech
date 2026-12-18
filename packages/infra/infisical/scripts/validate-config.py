#!/usr/bin/env python3
"""Fail-closed validation for private Infisical and Restic environment files."""

from __future__ import annotations

import argparse
import base64
import binascii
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
    backup = read_env(args.backup_env_file, ".backup.env")

    require(
        runtime,
        (
            "INFISICAL_IMAGE",
            "POSTGRES_IMAGE",
            "REDIS_IMAGE",
            "RESTIC_IMAGE",
            "POSTGRES_USER",
            "POSTGRES_DB",
            "POSTGRES_PASSWORD",
            "REDIS_PASSWORD",
            "ENCRYPTION_KEY",
            "AUTH_SECRET",
            "SITE_URL",
        ),
        ".env",
    )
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

    for key in ("INFISICAL_IMAGE", "POSTGRES_IMAGE", "REDIS_IMAGE", "RESTIC_IMAGE"):
        validate_image(key, runtime[key])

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
    if site_url.scheme != "https" or not site_url.hostname or site_url.username or site_url.password:
        fail("SITE_URL must be an HTTPS URL without embedded credentials")

    if not backup["RESTIC_REPOSITORY"].startswith("s3:"):
        fail("RESTIC_REPOSITORY must use the S3-compatible Restic backend")
    if not re.fullmatch(r"[A-Za-z0-9_-]{40,}", backup["RESTIC_PASSWORD"]):
        fail("RESTIC_PASSWORD must be at least 40 URL-safe random characters")
    for key in ("AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_DEFAULT_REGION"):
        if not backup[key].strip():
            fail(f"{key} must not be empty")

    generated_credentials = (
        runtime["POSTGRES_PASSWORD"],
        runtime["REDIS_PASSWORD"],
        runtime["ENCRYPTION_KEY"],
        runtime["AUTH_SECRET"],
        backup["RESTIC_PASSWORD"],
        backup["AWS_ACCESS_KEY_ID"],
        backup["AWS_SECRET_ACCESS_KEY"],
    )
    if len(generated_credentials) != len(set(generated_credentials)):
        fail("each database, service, encryption, authentication, and backup credential must be unique")

    print("Infisical configuration checks passed; secret values were not displayed.")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--env-file", type=Path, default=Path(".env"))
    parser.add_argument("--backup-env-file", type=Path, default=Path(".backup.env"))
    validate(parser.parse_args())


if __name__ == "__main__":
    main()
