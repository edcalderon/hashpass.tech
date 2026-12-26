#!/usr/bin/env python3
"""Run the hardened OVH VM baseline for the shared inference relay."""

from __future__ import annotations

import os
import json
import re
import stat
import subprocess
import sys
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parents[4]
KEY_DIR = REPO_ROOT / "config" / "keys"
MODULE_DIR = REPO_ROOT / "packages" / "infra" / "vm-baseline" / "ovh"
VARIABLE_FILE = KEY_DIR / "ovh" / "inference" / "inference-relay.tfvars"
STATE_FILE = KEY_DIR / "ovh" / "inference" / "inference-relay.tfstate"
ADMIN_CREDENTIAL_FILE = KEY_DIR / "ovh-admin.txt"
BACKEND_PATH = os.path.relpath(STATE_FILE, MODULE_DIR)


def require_private_file(path: Path) -> None:
    if path.is_symlink() or not path.is_file():
        raise SystemExit(f"Required private file must be a regular file: {path.name}")
    try:
        metadata = path.lstat()
    except OSError as exc:
        raise SystemExit(f"Required private file is unavailable: {path.name}") from exc
    if metadata.st_uid != os.getuid() or stat.S_IMODE(metadata.st_mode) != 0o600:
        raise SystemExit(f"Set {path.name} ownership to this user and permissions to 0600.")


def read_admin_credentials() -> dict[str, str]:
    require_private_file(ADMIN_CREDENTIAL_FILE)
    flags = os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0) | getattr(os, "O_CLOEXEC", 0)
    descriptor = -1
    try:
        descriptor = os.open(ADMIN_CREDENTIAL_FILE, flags)
        metadata = os.fstat(descriptor)
        if not stat.S_ISREG(metadata.st_mode) or metadata.st_uid != os.getuid():
            raise SystemExit("The local OVH admin credential file has an unexpected owner or type.")
        if stat.S_IMODE(metadata.st_mode) != 0o600:
            raise SystemExit("Set ovh-admin.txt permissions to 0600 before continuing.")
        with os.fdopen(descriptor, "r", encoding="utf-8") as credential_file:
            descriptor = -1
            lines = [line.strip() for line in credential_file if line.strip()]
    except (OSError, UnicodeDecodeError):
        raise SystemExit("Could not safely read the local OVH admin credential file.") from None
    finally:
        if descriptor >= 0:
            os.close(descriptor)

    if not lines or len(lines) % 2:
        raise SystemExit("The local OVH admin credential file has an unexpected format.")
    values: dict[str, str] = {}
    for index in range(0, len(lines), 2):
        label = re.sub(r"[^a-z0-9]", "", lines[index].casefold())
        if not label or label in values:
            raise SystemExit("The local OVH admin credential file has an unexpected format.")
        values[label] = lines[index + 1]
    required = {"applicationkey", "applicationsecret", "consumerkey"}
    if not required.issubset(values) or any(not values[field] for field in required):
        raise SystemExit("The local OVH admin credential file is missing a required field.")
    return values


def require_private_state() -> None:
    if STATE_FILE.exists() or STATE_FILE.is_symlink():
        require_private_file(STATE_FILE)


def backend_is_configured() -> bool:
    metadata_path = MODULE_DIR / ".terraform" / "terraform.tfstate"
    try:
        metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
        backend = metadata.get("backend", {})
        configured_path = backend.get("config", {}).get("path")
        if backend.get("type") != "local" or not isinstance(configured_path, str):
            return False
        configured = Path(configured_path)
        if not configured.is_absolute():
            configured = MODULE_DIR / configured
        return configured.resolve() == STATE_FILE.resolve()
    except (OSError, json.JSONDecodeError):
        return False


def terraform_env(use_admin_file: bool) -> dict[str, str]:
    if os.environ.get("TF_LOG") or os.environ.get("TF_LOG_PATH"):
        raise SystemExit("Disable Terraform provider debug logging before using the OVH runner.")

    env = os.environ.copy()
    for name in (
        "OVH_APPLICATION_KEY",
        "OVH_APPLICATION_SECRET",
        "OVH_CONSUMER_KEY",
        "OVH_ACCESS_TOKEN",
        "OVH_OAUTH_CLIENT_ID",
        "OVH_OAUTH_CLIENT_SECRET",
        "OVH_CLIENT_ID",
        "OVH_CLIENT_SECRET",
    ):
        env.pop(name, None)
    if use_admin_file:
        credentials = read_admin_credentials()
        env["OVH_APPLICATION_KEY"] = credentials["applicationkey"]
        env["OVH_APPLICATION_SECRET"] = credentials["applicationsecret"]
        env["OVH_CONSUMER_KEY"] = credentials["consumerkey"]
    env["OVH_ENDPOINT"] = "ovh-ca"
    os.umask(0o077)
    return env


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit(
            "Usage: terraform-ovh-inference-relay.py [--use-admin-file] <terraform arguments>"
        )

    terraform_args = sys.argv[1:]
    use_admin_file = terraform_args[0] == "--use-admin-file"
    if use_admin_file:
        terraform_args = terraform_args[1:]
    if not terraform_args:
        raise SystemExit("Terraform arguments are required.")

    command = terraform_args[0].split("=", 1)[0]
    if command not in {"init", "validate", "plan", "apply", "output", "show", "state"}:
        raise SystemExit("This runner permits only init, validate, plan, apply, output, show, and state.")
    if use_admin_file and command not in {"plan", "apply"}:
        raise SystemExit("The temporary admin-file mode is limited to Terraform plan and apply.")

    needs_credentials = command in {"plan", "apply"}
    env = terraform_env(use_admin_file=use_admin_file and needs_credentials)
    needs_vars = command == "plan" or (command == "apply" and not any(
        not arg.startswith("-") for arg in terraform_args[1:]
    ))
    if needs_vars:
        require_private_file(VARIABLE_FILE)
    if command in {"plan", "apply", "output", "show", "state"}:
        require_private_state()

    base = ["terraform", f"-chdir={MODULE_DIR}"]
    backend_args = [
        "init",
        "-input=false",
        "-reconfigure",
        f"-backend-config=path={BACKEND_PATH}",
    ]
    if command == "init":
        os.execvpe(base[0], [*base, *terraform_args, "-reconfigure", f"-backend-config=path={BACKEND_PATH}"], env)

    if command in {"plan", "apply"}:
        result = subprocess.run([*base, *backend_args], env=env, check=False)
        if result.returncode != 0:
            raise SystemExit(result.returncode)
    elif command in {"output", "show", "state"} and not backend_is_configured():
        raise SystemExit("The inference-relay state backend is not active; run this runner with init first.")

    if command == "plan":
        terraform_args.append(f"-var-file={VARIABLE_FILE}")
    elif command == "apply":
        has_saved_plan = any(not arg.startswith("-") for arg in terraform_args[1:])
        if not has_saved_plan:
            raise SystemExit("Apply requires the exact saved plan file that was reviewed.")
    os.execvpe(base[0], [*base, *terraform_args], env)


if __name__ == "__main__":
    main()
