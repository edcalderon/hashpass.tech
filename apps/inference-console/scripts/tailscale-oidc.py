#!/usr/bin/env python3

import base64
import binascii
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.parse import parse_qsl, quote, urlencode, urlsplit, urlunsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener


class RejectRedirects(HTTPRedirectHandler):
    def redirect_request(self, request, response, code, message, headers, new_url):
        return None


def run_tailscale(arguments, timeout):
    try:
        result = subprocess.run(
            ["tailscale", *arguments],
            check=False,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
            text=True,
            timeout=timeout,
        )
    except (OSError, subprocess.TimeoutExpired) as error:
        raise RuntimeError("Tailscale command failed; command output was suppressed.") from error
    if result.returncode != 0:
        diagnostic = result.stderr.lower()
        if any(term in diagnostic for term in ("permission denied", "access denied")) and any(
            term in diagnostic for term in ("tailscaled", "socket", "unix:")
        ):
            reason = "the runner cannot access the local Tailscale daemon socket"
        elif "tag" in diagnostic and any(
            term in diagnostic for term in ("not permitted", "not owned", "invalid")
        ):
            reason = "the federated identity is not authorized to advertise the configured tag"
        elif any(term in diagnostic for term in ("not permitted", "access denied")):
            reason = "Tailscale rejected the federated identity or its auth-key scope"
        elif any(term in diagnostic for term in ("unauthorized", "forbidden", "invalid token", "401", "403")):
            reason = "Tailscale rejected the OIDC credential or client policy"
        elif any(term in diagnostic for term in ("timed out", "timeout", "deadline exceeded")):
            reason = "the Tailscale command timed out"
        elif any(term in diagnostic for term in ("tailscaled", "connection refused", "no such file or directory")):
            reason = "the local Tailscale daemon is unavailable"
        else:
            reason = "the cause is unclassified; inspect the runner's Tailscale service journal"
        detail = " ".join(result.stderr.split())
        detail = re.sub(r"(?i)(authorization\s*:\s*bearer\s+)\S+", r"\1[redacted]", detail)
        detail = re.sub(r"(?i)(--id-token(?:=|\s+))\S+", r"\1[redacted]", detail)
        detail = re.sub(r"(?i)(--client-id=)\S+", r"\1[redacted]", detail)
        detail = re.sub(r"(?i)(token|secret|password)([=:]\s*)\S+", r"\1\2[redacted]", detail)
        detail = re.sub(
            r"\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b",
            "[redacted]",
            detail,
        )[:360]
        detail = re.sub(r"\btskey-[A-Za-z0-9_-]+\b", "[redacted]", detail)
        detail = detail[:360]
        suffix = f" Sanitized Tailscale detail: {detail}" if detail else ""
        raise RuntimeError(f"Tailscale command failed (exit {result.returncode}): {reason}.{suffix}")


def required_environment(name):
    value = os.environ.get(name)
    if not value:
        raise RuntimeError("Required GitHub OIDC or Tailscale settings are missing.")
    return value


def run_identity():
    run_id = required_environment("GITHUB_RUN_ID")
    run_attempt = required_environment("GITHUB_RUN_ATTEMPT")
    if not re.fullmatch(r"\d+", run_id) or not re.fullmatch(r"\d+", run_attempt):
        raise RuntimeError("Required GitHub OIDC or Tailscale settings are invalid.")
    return run_id, run_attempt


def request_id_token():
    request_url = required_environment("ACTIONS_ID_TOKEN_REQUEST_URL")
    request_token = required_environment("ACTIONS_ID_TOKEN_REQUEST_TOKEN")
    audience = required_environment("TAILSCALE_OIDC_AUDIENCE")
    parsed = urlsplit(request_url)
    hostname = parsed.hostname or ""
    is_github_oidc_host = hostname == "actions.githubusercontent.com" or hostname.endswith(
        ".actions.githubusercontent.com"
    )
    if (
        parsed.scheme != "https"
        or not is_github_oidc_host
        or parsed.port not in (None, 443)
        or parsed.username
        or parsed.password
        or parsed.fragment
    ):
        raise RuntimeError("GitHub returned an invalid OIDC token endpoint.")
    query = dict(parse_qsl(parsed.query, keep_blank_values=True))
    query["audience"] = audience
    token_url = urlunsplit((parsed.scheme, parsed.netloc, parsed.path, urlencode(query), parsed.fragment))
    request = Request(token_url, headers={"Authorization": f"Bearer {request_token}"})
    try:
        opener = build_opener(RejectRedirects())
        with opener.open(request, timeout=15) as response:
            payload = json.load(response)
    except Exception as error:
        raise RuntimeError("GitHub did not issue the Tailscale OIDC token.") from error
    token = payload.get("value") if isinstance(payload, dict) else None
    if not isinstance(token, str) or len(token) < 100:
        raise RuntimeError("GitHub returned an invalid Tailscale OIDC token.")
    return token


def verify_identity_token(token):
    try:
        payload = token.split(".")[1]
        payload += "=" * (-len(payload) % 4)
        claims = json.loads(base64.urlsafe_b64decode(payload.encode("ascii")))
    except (IndexError, ValueError, binascii.Error) as error:
        raise RuntimeError("GitHub returned an unreadable OIDC identity token.") from error
    if not isinstance(claims, dict):
        raise RuntimeError("GitHub returned an invalid OIDC identity token payload.")

    issuer = claims.get("iss")
    audience = claims.get("aud")
    subject = claims.get("sub")
    expected_audience = required_environment("TAILSCALE_OIDC_AUDIENCE")
    expected_subject = f"repo:{required_environment('GITHUB_REPOSITORY')}:environment:inference-production"
    audience_values = audience if isinstance(audience, list) else [audience]
    audience_text = ",".join(str(value) for value in audience_values if isinstance(value, str))
    print(f"GitHub OIDC claims: iss={issuer} aud={audience_text} sub={subject}")

    if issuer != "https://token.actions.githubusercontent.com":
        raise RuntimeError("GitHub OIDC issuer does not match the configured Tailscale trust credential.")
    if expected_audience not in audience_values:
        raise RuntimeError("GitHub OIDC audience does not match the configured Tailscale client audience.")
    if subject != expected_subject:
        raise RuntimeError("GitHub OIDC subject does not match the inference-production environment binding.")


def marker_path(run_id, run_attempt):
    runner_temp = Path(os.environ.get("RUNNER_TEMP", tempfile.gettempdir()))
    if not runner_temp.is_dir():
        raise RuntimeError("The GitHub runner temporary directory is unavailable.")
    return runner_temp / f"hashpass-inference-tailscale-connected-{run_id}-{run_attempt}"


def connect():
    token = request_id_token()
    verify_identity_token(token)
    client_id = required_environment("TAILSCALE_OAUTH_CLIENT_ID")
    tag = required_environment("TAILSCALE_AUTH_TAG")
    run_id, run_attempt = run_identity()
    if not re.fullmatch(r"tag:[a-z0-9-]+", tag):
        raise RuntimeError("Required GitHub OIDC or Tailscale settings are invalid.")

    runner_temp = os.environ.get("RUNNER_TEMP")
    token_directory = Path(tempfile.mkdtemp(prefix="hashpass-tailscale-", dir=runner_temp))
    os.chmod(token_directory, 0o700)
    token_path = token_directory / "id-token"
    marker = marker_path(run_id, run_attempt)
    try:
        descriptor = os.open(token_path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(descriptor, "w", encoding="utf-8") as token_file:
            token_file.write(token)
        hostname = f"hashpass-inference-ci-{run_id}-{run_attempt}"
        tailscale_client = f"{quote(client_id, safe='')}?preauthorized=true&ephemeral=true"
        run_tailscale(
            [
                "up",
                f"--advertise-tags={tag}",
                f"--hostname={hostname}",
                "--accept-dns=false",
                f"--client-id={tailscale_client}",
                f"--id-token=file:{token_path}",
            ],
            120,
        )
        marker_flags = os.O_WRONLY | os.O_CREAT | os.O_EXCL
        if hasattr(os, "O_NOFOLLOW"):
            marker_flags |= os.O_NOFOLLOW
        descriptor = os.open(marker, marker_flags, 0o600)
        with os.fdopen(descriptor, "w", encoding="ascii") as marker_file:
            marker_file.write("connected\n")
        print("Connected to the private Tailscale network with an ephemeral OIDC identity.")
    finally:
        try:
            token_path.unlink(missing_ok=True)
            token_directory.rmdir()
        except OSError as error:
            raise RuntimeError("Could not remove temporary Tailscale identity material.") from error


def logout():
    run_id, run_attempt = run_identity()
    marker = marker_path(run_id, run_attempt)
    if not marker.is_file():
        return
    run_tailscale(["logout"], 30)
    marker.unlink()
    print("Disconnected the ephemeral Tailscale identity.")


def main():
    if len(sys.argv) != 2 or sys.argv[1] not in {"connect", "logout"}:
        raise RuntimeError("Expected action: connect or logout.")
    if sys.argv[1] == "connect":
        connect()
    else:
        logout()


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)
