#!/usr/bin/env python3
"""Run Terraform with the local, project-scoped OVH credential."""

from __future__ import annotations

import os
import re
import stat
import sys
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parents[4]
KEY_DIR = REPO_ROOT / "config" / "keys"
MODULE_DIR = REPO_ROOT / "packages" / "infra" / "infisical" / "ovh"
CREDENTIAL_FILE = KEY_DIR / "ovh-infisical.txt"
PROJECT_ID_FILE = KEY_DIR / "ovh-infisical-project-id.txt"


def require_private_file(path: Path) -> None:
    try:
        mode = stat.S_IMODE(path.stat().st_mode)
    except OSError as exc:
        raise SystemExit(f"Required private file is unavailable: {path.name}") from exc
    if mode & 0o077:
        raise SystemExit(f"Set {path.name} permissions to 0600 before continuing.")


def read_labeled_values(path: Path) -> dict[str, str]:
    require_private_file(path)
    lines = [line.strip() for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]
    if not lines or len(lines) % 2:
        raise SystemExit(f"Unexpected credential file format: {path.name}")

    result: dict[str, str] = {}
    for index in range(0, len(lines), 2):
        key = re.sub(r"[^a-z0-9]", "", lines[index].casefold())
        result[key] = lines[index + 1]
    return result


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit("Usage: terraform-ovh.py <terraform arguments>")

    credentials = read_labeled_values(CREDENTIAL_FILE)
    required = {
        "applicationkey": "OVH_APPLICATION_KEY",
        "applicationsecret": "OVH_APPLICATION_SECRET",
        "consumerkey": "OVH_CONSUMER_KEY",
    }
    env = os.environ.copy()
    for field, variable in required.items():
        value = credentials.get(field)
        if not value:
            raise SystemExit(f"{CREDENTIAL_FILE.name} is missing a required field.")
        env[variable] = value

    require_private_file(PROJECT_ID_FILE)
    service_name = PROJECT_ID_FILE.read_text(encoding="utf-8").strip()
    if not re.fullmatch(r"[0-9a-fA-F-]{32,36}", service_name):
        raise SystemExit(f"{PROJECT_ID_FILE.name} has an unexpected format.")

    env["TF_VAR_service_name"] = service_name
    env["OVH_ENDPOINT"] = "ovh-ca"
    os.umask(0o077)

    args = ["terraform", f"-chdir={MODULE_DIR}", *sys.argv[1:]]
    os.execvpe(args[0], args, env)


if __name__ == "__main__":
    main()
