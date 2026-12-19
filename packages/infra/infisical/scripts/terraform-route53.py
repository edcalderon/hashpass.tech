#!/usr/bin/env python3
"""Run the Infisical Route 53 adapter after a private AWS account check."""

from __future__ import annotations

import os
import re
import stat
import subprocess
import sys
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parents[4]
KEY_DIR = REPO_ROOT / "config" / "keys"
MODULE_DIR = REPO_ROOT / "packages" / "infra" / "infisical" / "dns" / "route53"
VARIABLE_FILE = KEY_DIR / "infisical-route53.tfvars"
AWS_PROFILE = "hashpass"


def fail(message: str) -> None:
    raise SystemExit(f"Route 53 adapter error: {message}")


def expected_account_id() -> str:
    expected = os.environ.get("AWS_TARGET_ACCOUNT_ID") or os.environ.get("EXPECTED_AWS_ACCOUNT_ID")
    if not expected or not re.fullmatch(r"\d{12}", expected):
        fail("load the private expected AWS account ID before continuing")

    identity = subprocess.run(
        [
            "aws",
            "sts",
            "get-caller-identity",
            "--profile",
            AWS_PROFILE,
            "--query",
            "Account",
            "--output",
            "text",
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    if identity.returncode or identity.stdout.strip() != expected:
        fail("the hashpass AWS identity does not match the private expected account")
    return expected


def require_private_variable_file() -> None:
    try:
        mode = stat.S_IMODE(VARIABLE_FILE.stat().st_mode)
    except OSError as exc:
        raise SystemExit("Route 53 adapter error: private tfvars file is missing") from exc
    if mode & 0o077:
        fail("set config/keys/infisical-route53.tfvars permissions to 0600")


def main() -> None:
    if len(sys.argv) < 2:
        fail("usage: terraform-route53.py <terraform arguments>")

    expected = expected_account_id()
    command = sys.argv[1].split("=", 1)[0]
    env = os.environ.copy()
    env["AWS_PROFILE"] = AWS_PROFILE
    env["AWS_DEFAULT_REGION"] = "us-east-1"
    env["TF_VAR_expected_account_id"] = expected
    os.umask(0o077)

    args = ["terraform", f"-chdir={MODULE_DIR}", *sys.argv[1:]]
    if command in {"plan", "apply"}:
        require_private_variable_file()
        args.append(f"-var-file={VARIABLE_FILE}")
    os.execvpe(args[0], args, env)


if __name__ == "__main__":
    main()
