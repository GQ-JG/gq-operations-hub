# Development environment and future hosting

The latest instruction authorizes disposable development and synthetic test data, postponing formal custodian/approver designation. Local setup does not require those appointments. Production and real employee onboarding remain unapproved.

## Current guardrails

APP_ENV=development requires loopback application and Supabase origins; GQ_TEST_DATA_ONLY=true is mandatory. Hosted staging additionally requires GQ_STAGING_AUTHORIZED=true, valid HTTPS and test-data confirmation. No staging authorization or project was supplied. APP_ENV=production is rejected. Public signup is disabled in supabase/config.toml; validate its actual provider state after startup.

| Variable | Purpose |
| --- | --- |
| APP_ENV | development for the current local setup; production disabled |
| GQ_TEST_DATA_ONLY | Explicit development/test data gate |
| APP_ORIGIN | Exact request Origin for CSRF checks and email redirects |
| SUPABASE_URL | Local Auth/PostgREST endpoint |
| SUPABASE_PUBLISHABLE_KEY | Nonprivileged API key for user-token requests |
| SUPABASE_SECRET_KEY | Server-only Auth invitation administration; not employee reads/writes |
| SUPABASE_DB_URL | Local fixture tool only; not runtime data access |
| GQ_TEST_PASSWORD | Disposable fixture password, supplied outside source |
| GQ_STAGING_AUTHORIZED | Future explicit staging-resource authorization; not a permission grant |

Copy .env.example to ignored .env.local; never commit populated secrets. The invitation TTL is a private database setting (default one hour, bounded five minutes to seven days). Do not mistake the Auth provider's token expiry for the application invitation expiry; both are checked by their respective boundaries. SMTP/email delivery is through the local Supabase inbox for reserved .test emails.

## Hosting decision and deferred setup

### Alternate invitation email

Local development continues to use Mailpit for `.test` addresses. The Resend key is only required on authorized hosted staging.

For a staging pilot, set `APP_ENV=staging`, `GQ_TEST_DATA_ONLY=true`, and `GQ_STAGING_AUTHORIZED=true`. Supply hosted HTTPS values for `APP_ORIGIN` and `SUPABASE_URL`, plus the staging project's `SUPABASE_PUBLISHABLE_KEY` and server-only `SUPABASE_SECRET_KEY`. Set `GQ_ALTERNATE_INVITE_FROM="GQ Operations Hub <invitations@notify.gqmgmt.co>"` and store the restricted `RESEND_API_KEY` as a server-only secret.

Apply the alternate-invitation migrations to the staging database. Provision an approved synthetic Staff profile whose primary address is a controlled real inbox. Record each exact lowercase primary/alternate inbox pair in `gq_private.staging_alternate_recipients` through the staging database owner. Keep `GQ_ALTERNATE_INVITE_STAGING_ENABLED=false` until these approvals, the Supabase primary-email delivery, and the existing `/accept` redirect are configured. Set it to `true` only for the approved pilot.

GQ-owned Vercel remains selected. No hosted company project was created, and no personal project is represented as company-owned. Keep GitHub and Supabase ownership confirmation for eventual hosted/internal testing. Preserve the existing unpublished Site ID; do not create a second Site. A Vercel Node standalone deployment is distinct from Sites Cloudflare Worker publication. The Sites manifest now holds identity only, preventing stale static-output packaging.

Before production: company resources and formal access configuration, clean dependency install/lockfile, supported package security review, tested backup/restore, verified sender, exact redirects, distributed rate limits/trusted proxy configuration, security administration MFA/dual control, durable database denial auditing, full integration/browser tests and verified deployment. None is inferred from a successful server build.
