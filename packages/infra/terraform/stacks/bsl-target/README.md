# BSL hosting retirement

This stack is now a retirement guard for the former BSL web environment.

- The old BSL build pipelines, custom actions, workers, public bucket policies,
  and S3 website endpoints are removed.
- The production and development site buckets remain with their objects intact.
  Public access is blocked and `prevent_destroy` protects the buckets.
- The pipeline artifact bucket is not owned by this stack. Its existing
  lifecycle continues expiring stale build artifacts.
- BSL Supabase projects, event records, and account data are outside this stack
  and remain untouched.

Do not run `terraform destroy` against this stack. It is intentionally retained
to keep the archival site buckets private and protected from deletion.
