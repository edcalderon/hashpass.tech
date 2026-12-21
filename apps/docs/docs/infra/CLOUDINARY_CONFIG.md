# Cloudinary image delivery (deprecated)

**Status:** deprecated for new HASHPASS media as of October 2026.

Cloudinary is no longer the upload or delivery path for speaker/profile media.
Do not create new Cloudinary assets, add Cloudinary URLs to database records,
or add Cloudinary credentials to repository files.

## Retired BSL media workflow

The BSL-specific S3/CDN sync and its dedicated host/environment variables were
retired on 2026-12-20. The old `sync:bsl-colombia` commands and scheduled
workflow no longer exist. Do not restore or run those instructions as a way to
manage production media.

Historical event and speaker records remain in the core database. Existing
image URLs may still reference prior storage or hostnames; their continued
availability is not guaranteed after the BSL hosting retirement. Keep those
records intact and use the currently supported core event-media workflow for
future changes.

## Legacy Cloudinary compatibility

Existing Cloudinary URLs may remain in historical records while they are being
replaced. The following code is retained only so those records can continue to
render:

- `apps/mobile-app/lib/cloudinary.ts` can recognize and transform an existing
  Cloudinary URL.
- `OptimizedImage` may optimize an existing Cloudinary URL when a legacy caller
  passes one explicitly.
- `CloudinaryImageUpload` and `CloudinaryDemo` are legacy/demo code and are not
  a production speaker upload workflow.

Cloudinary must not be used as a guessed fallback for missing event images.
