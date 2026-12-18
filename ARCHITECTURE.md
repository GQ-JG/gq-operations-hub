# Development architecture

The latest user instruction authorizes development now with test data. Formal Security Custodian and Independent Setup Approver designation is deferred until the core is stable and ready for internal testing. These administrative formalities do not block writing or testing development code. They remain requirements for enabling future security administration/real onboarding.

## Runtime and data flow

Next.js App Router runs on Node with output: standalone. The selected future deployment is a GQ-owned Vercel project. The existing Sites identity is retained, but its obsolete static output mapping was removed to prevent publishing a stale export. No Cloudflare Worker deployment or Vercel deployment is configured or claimed.

Public auth forms POST same-origin JSON to a Next handler. Tokens returned by Supabase Auth are held only in server HttpOnly, SameSite=Strict cookies. Cookie Secure is required outside local HTTP. No browser localStorage session is used. Page rendering validates the access token through Auth /user and calls hub_actor under the same user token. Every protected API repeats that check. RLS independently resolves the live Staff/identity/session record, so client labels and stale token role metadata confer no application privilege.

The API redirects unauthorized page access to /login; APIs return appropriate 401/403 responses. Expired access cookies use a POST refresh path; client Staff requests retry once after a shared refresh request. Provider refresh rotation needs actual concurrent-tab testing. Session-specific revocation records and identity cutoffs block already-issued JWTs through RLS. Private responses use no-store headers.

Normal data access uses the publishable key plus the user's bearer JWT. Only the invitation delivery adapter uses the server Auth administration key. PostgreSQL SECURITY DEFINER functions own tightly bounded mutations with an empty search_path, explicit checks and restricted EXECUTE grants. Caller-supplied role, grants and identity fields are rejected by the API; direct table DML is revoked. No service key is used for employee CRUD.

## Scope and deferred work

Operational role and additional permission joins stay independent. Normal Admin can create Employee profiles and edit unprivileged basic profiles. Privileged target edits/invites are denied to avoid indirect account takeover. Assignment routes remain disabled; there is no hidden development privilege bypass. SQL test fixtures provide disposable combinations for testing, not standing company security authority.

No attendance, time off, operations replacement, external integrations or AI implementation was added. Restricted KB test rows exist solely to test article-read boundaries.

## Environment limits

APP_ENV=development requires loopback application and Auth origins. Staging requires an explicit GQ_STAGING_AUTHORIZED flag and test-data confirmation; no hosted staging is configured. APP_ENV=production is denied. This is an intentional release gate, not a substitute for eventual production hardening.

Auth provider limits and a bounded process-local limiter provide development abuse controls. The process limiter is not a distributed Vercel rate limiter; trusted proxy/IP configuration, durable rate limits and deployment security headers/CSP remain production work. Raw rejected database DML requires database audit logging; SQL function denial results are logged transactionally without rolling back their audit entries.

No database integration correctness, mail delivery, browser interaction, production compatibility or security certification is inferred from unit tests or compilation.
