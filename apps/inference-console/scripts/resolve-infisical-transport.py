#!/usr/bin/env python3
"""Validate and resolve the private route used by inference-console CI."""

from __future__ import annotations

import ipaddress
import os
import re
import sys


def required(env: dict[str, str], name: str) -> str:
    value = env.get(name, "").strip()
    if not value:
        raise ValueError(f"{name} is required for the selected Infisical transport")
    return value


def ipv4(value: str) -> ipaddress.IPv4Address:
    try:
        address = ipaddress.ip_address(value)
    except ValueError as error:
        raise ValueError("the configured Infisical route must be an IPv4 address") from error
    if not isinstance(address, ipaddress.IPv4Address):
        raise ValueError("the configured Infisical route must be an IPv4 address")
    return address


def resolve(env: dict[str, str]) -> tuple[str, ipaddress.IPv4Address]:
    transport = env.get("INFISICAL_TRANSPORT", "tailscale").strip()
    if transport == "tailscale":
        route_address = ipv4(required(env, "INFISICAL_TAILNET_IP"))
        required(env, "TAILSCALE_OAUTH_CLIENT_ID")
        auth_tag = required(env, "TAILSCALE_AUTH_TAG")
        audience = required(env, "TAILSCALE_OIDC_AUDIENCE")
        client_id = env["TAILSCALE_OAUTH_CLIENT_ID"].strip()
        if not re.fullmatch(r"tag:[a-z0-9-]+", auth_tag):
            raise ValueError("TAILSCALE_AUTH_TAG must be a lowercase device tag")
        if audience != f"api.tailscale.com/{client_id}":
            raise ValueError("TAILSCALE_OIDC_AUDIENCE must match the selected OAuth client")
        if route_address not in ipaddress.ip_network("100.64.0.0/10"):
            raise ValueError("the Tailscale route must be inside 100.64.0.0/10")
        return transport, route_address

    if transport == "ovh-vrack":
        route_address = ipv4(required(env, "INFISICAL_VRACK_IP"))
        interface = required(env, "INFISICAL_VRACK_INTERFACE")
        if not re.fullmatch(r"[A-Za-z0-9_.:-]{1,15}", interface):
            raise ValueError("INFISICAL_VRACK_INTERFACE has an invalid interface name")
        private_ranges = (
            ipaddress.ip_network("10.0.0.0/8"),
            ipaddress.ip_network("172.16.0.0/12"),
            ipaddress.ip_network("192.168.0.0/16"),
        )
        if not any(route_address in network for network in private_ranges):
            raise ValueError("the vRack route must use an RFC1918 private IPv4 address")
        return transport, route_address

    raise ValueError("INFISICAL_TRANSPORT must be tailscale or ovh-vrack")


def main() -> int:
    try:
        transport, route_address = resolve(dict(os.environ))
    except ValueError as error:
        print(str(error), file=sys.stderr)
        return 2

    print(f"INFISICAL_TRANSPORT={transport}")
    print(f"INFISICAL_ROUTE_IP={route_address}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
