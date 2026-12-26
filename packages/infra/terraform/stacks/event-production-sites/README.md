# Event production sites: retired

This Terraform stack no longer provisions event sites. BSL and CBWeek
CloudFront distributions, Route 53 records, certificates, and deploy roles
were retired. Versioned S3 site buckets are retained with their objects and
removed from Terraform management to avoid deleting stored site versions.

The shared HASHPASS API, database, and event records are not owned by this
stack and are unaffected.
