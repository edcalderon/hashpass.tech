# Demo event sites: retired

This Terraform stack no longer provisions demo event sites. The CBWeek
development pipeline, CloudFront distribution, Route 53 records, certificate,
and build roles were retired. The versioned S3 site bucket is retained
with its objects and removed from Terraform management to avoid deleting stored
site versions. The empty pipeline artifact bucket is removed.

The shared development Supabase project and its event data are not owned by
this stack and are unaffected.
