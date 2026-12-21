# HASHPASS AWS Account Cutover

> Status: complete. Last verified 2026-09-02.

> The BSL and CBWeek hosting resources and DNS routes described below were
> retired on 2026-12-20. Current active AWS paths are documented in
> [`DEPLOYMENT_MAP.md`](../DEPLOYMENT_MAP.md).

At the 2026-09-02 cutover verification, live HASHPASS infrastructure was in
the AWS account selected by the local `hashpass` profile. That inventory then
included BSL hosting; BSL and CBWeek hosting were retired on 2026-12-20.
Current live delivery is listed in `DEPLOYMENT_MAP.md`.

The `default` profile is a legacy LSTS account. It is decommissioning-only:
never deploy HASHPASS resources, apply Terraform, or create budgets there.

## Required operator check

Before mutating AWS, select `hashpass` explicitly and compare its STS account
identity to the private expected account ID without printing it. Do the same
check before any legacy cleanup with `default`.

## Completion evidence

- Public `hashpass.tech` NS records matched the hosted zone in the production account at that cutover.
- BSL hosts resolved to production-account CloudFront distributions at that cutover; those distributions and DNS routes are now retired.
- The old experimental Amplify sites, disabled legacy CloudFront distributions,
  legacy EBS volumes, and legacy HashPass parameter/secret copies have been retired.

## Legacy cleanup policy

Only delete a resource in `default` after confirming that it is HashPass-owned,
has no live alias or workload, and has a replacement in `hashpass` where it
contains operational state. Do not remove unrelated LSTS resources merely
because they share the legacy account.
