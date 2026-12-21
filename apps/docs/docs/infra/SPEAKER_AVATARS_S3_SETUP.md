# Speaker avatar storage (historical BSL workflow)

**Status:** the BSL-specific sync workflow, CDN hostnames, and database
credentials were retired on 2026-12-20. This page is retained as migration
history and is not an active runbook.

Do not run the former `sync:bsl-colombia` commands, recreate the deleted GitHub
workflow, or add BSL-specific database/CDN variables. BSL event and speaker
records remain in the core database. Their historical image rows and stored
objects were not intentionally deleted, but URLs using retired hosts may no
longer be publicly reachable.

The old object layout was:

```text
events/{event-id}/speakers/{speaker-slug}-{sha256-prefix}.{extension}
```

The old host-specific upload and verification steps no longer apply. Keep
existing rows intact. For new or repaired event media, use the currently
supported core event-media workflow and a core-hosted URL.
