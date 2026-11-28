# Deployment Procedures

## Deployment Architecture

The main introduction website is intended to operate
as an independent static website hosted through GitHub Pages.

Cloudflare DNS may be used for existing domain management.

Cloudflare Workers are not part of the intended architecture.

## Pre-Deployment Validation

Before deployment:

1. Review source code changes.
2. Verify dependency installation.
3. Run the production build.
4. Review generated website files.
5. Check for confidential information.
6. Verify navigation and asset paths.
7. Confirm accessibility and responsive behavior.

## Deployment Source

Only validated production website output should be
published through the configured GitHub Pages source.

Development dependencies and private configuration files
must not be included in production website output.

## Domain Management

Existing domain names should be preserved.

DNS changes require explicit authorization and verification.

## Production Verification

After deployment, verify:

- Website availability.
- HTTPS operation.
- Navigation and links.
- Images and static assets.
- Browser compatibility.
- Responsive layouts.

## Rollback

Maintain sufficient Git history and deployment records
to restore a previously validated version when necessary.

## Deployment Authority

Production deployment and domain changes remain under
authorized GR Studios AI LLC control.

---

Copyright (c) 2026 GR Studios AI LLC.

Where Imagination Meets Intelligence.
