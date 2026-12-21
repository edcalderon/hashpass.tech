# Event production sites: retired

This Terraform stack no longer provisions event sites. CBWeek's production
CloudFront distribution, Route 53 records, certificate, and deploy role were
retired. The versioned S3 site bucket is retained with its objects and
removed from Terraform management to avoid deleting stored site versions.

The shared HASHPASS API, database, and event records are not owned by this
stack and are unaffected.
