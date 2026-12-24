#!/usr/bin/env python3
"""Run the generic OVH VM baseline adapter with private local inputs."""

from __future__ import annotations

import os
import re
import shutil
import stat
import subprocess
import sys
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parents[4]
KEY_DIR = REPO_ROOT / "config" / "keys"
MODULE_DIR = REPO_ROOT / "packages" / "infra" / "vm-baseline" / "ovh"
VARIABLE_FILE = KEY_DIR / "ovh-vm-baseline.tfvars"
STATE_FILE = KEY_DIR / "ovh-vm-baseline.tfstate"
ADMIN_CREDENTIAL_FILE = KEY_DIR / "ovh-admin.txt"
KEYRING_ATTRIBUTES = (
    "application",
    "hashpass",
    "service",
    "ovh",
    "profile",
    "vm-baseline",
    "account",
    "terraform-provisioner",
)


def require_private_file(path: Path) -> None:
    if path.is_symlink() or not path.is_file():
        raise SystemExit(f"Required private file must be a regular file: {path.name}")
    try:
        metadata = path.lstat()
    except OSError as exc:
        raise SystemExit(f"Required private file is unavailable: {path.name}") from exc
    if metadata.st_uid != os.getuid():
        raise SystemExit(f"Required private file must be owned by this user: {path.name}")
    if stat.S_IMODE(metadata.st_mode) != 0o600:
        raise SystemExit(f"Set {path.name} permissions to 0600 before continuing.")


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


def keyring_value(field: str, env: dict[str, str]) -> str:
    executable = shutil.which("secret-tool", path=env.get("PATH"))
    if executable is None:
        raise SystemExit("Install the Secret Service client before using the OVH Terraform runner.")
    try:
        result = subprocess.run(
            [executable, "lookup", *KEYRING_ATTRIBUTES, "field", field],
            check=False,
            capture_output=True,
            text=True,
            timeout=15,
            env=env,
        )
    except (OSError, subprocess.TimeoutExpired):
        raise SystemExit("Could not query the local Secret Service keyring.") from None
    value = result.stdout.strip()
    if result.returncode != 0 or not value or "\n" in value:
        raise SystemExit("The Terraform service-account entry is missing from the local keyring.")
    return value


def read_service_account(env: dict[str, str]) -> tuple[str, str]:
    return keyring_value("client-id", env), keyring_value("client-secret", env)


def require_private_state(path: Path) -> None:
    if not path.exists() and not path.is_symlink():
        return
    require_private_file(path)


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit(
            "Usage: terraform-ovh-vm-baseline.py [--use-admin-file] <terraform arguments>"
        )

    terraform_args = sys.argv[1:]
    use_admin_file = terraform_args[0] == "--use-admin-file"
    if use_admin_file:
        terraform_args = terraform_args[1:]
    if not terraform_args:
        raise SystemExit("Terraform arguments are required.")

    command = terraform_args[0].split("=", 1)[0]
    if use_admin_file and command not in {"plan", "apply"}:
        raise SystemExit("The temporary admin-file mode is limited to Terraform plan and apply.")
    state_commands = {
        "plan",
        "apply",
        "destroy",
        "import",
        "refresh",
        "output",
        "show",
        "state",
        "workspace",
    }
    if command in state_commands:
        require_private_state(STATE_FILE)

    apply_has_plan = command == "apply" and any(
        not arg.startswith("-") for arg in terraform_args[1:]
    )
    needs_variable_file = command in {"plan", "destroy", "import", "refresh"} or (
        command == "apply" and not apply_has_plan
    )
    if needs_variable_file:
        require_private_file(VARIABLE_FILE)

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
    credential_commands = {"plan", "apply", "destroy", "import", "refresh"}
    if command in credential_commands and use_admin_file:
        credentials = read_admin_credentials()
        env["OVH_APPLICATION_KEY"] = credentials["applicationkey"]
        env["OVH_APPLICATION_SECRET"] = credentials["applicationsecret"]
        env["OVH_CONSUMER_KEY"] = credentials["consumerkey"]
    elif command in credential_commands:
        client_id, client_secret = read_service_account(env)
        env["OVH_CLIENT_ID"] = client_id
        env["OVH_CLIENT_SECRET"] = client_secret
    env["OVH_ENDPOINT"] = "ovh-ca"
    os.umask(0o077)

    args = ["terraform", f"-chdir={MODULE_DIR}", *terraform_args]
    if command in {"plan", "destroy", "import", "refresh"}:
        args.append(f"-var-file={VARIABLE_FILE}")
    elif command == "apply":
        # A saved plan already contains its variable values and rejects an
        # additional -var-file. Apply from vars when no positional plan was
        # supplied; otherwise preserve Terraform's saved-plan semantics.
        if not apply_has_plan:
            args.append(f"-var-file={VARIABLE_FILE}")

    os.execvpe(args[0], args, env)


if __name__ == "__main__":
    main()
