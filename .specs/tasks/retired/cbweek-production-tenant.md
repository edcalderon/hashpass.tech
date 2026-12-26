id: task-cbweek-production-tenant
type: task-spec
status: retired
title: Retired CBWeek standalone hosting proposal
tags: [cbweek, retired, infrastructure]
---

# Retired CBWeek standalone hosting proposal

This proposal was retired on 2026-12-20 when the BSL and CBWeek standalone
event-site environments were removed. Do not provision the proposed
`cbweek2026.hashpass.tech` or `cbweek-dev.hashpass.tech` hosts, add them to
trusted-origin or CORS lists, or recreate their deployment targets.

The `cbweek2026` event identity and its historical data remain in the shared
core application. That event slug does not imply a separate host or database.
The old site objects remain private archival data. The current operational
state is recorded in the [deployment map](../../../apps/docs/docs/infra/DEPLOYMENT_MAP.md).
