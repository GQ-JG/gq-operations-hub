# Authentication flow — development code

Implementation entry points: lib/server/api.ts, provider.ts, identity.ts and supabase/migrations/202612160001_identity.sql. Uses Supabase Auth's HTTP endpoints without requiring a new SDK dependency. No production auth or real employee data is configured.

## Sign-in and session checks

POST /api/auth/sign-in exchanges email/password with Auth, then verifies the returned identity and active registered Staff through hub_actor under the user JWT before setting HttpOnly cookies. An Auth account without Staff/onboarding is denied. Every protected API and page repeats identity resolution. Refresh exchanges the refresh token and rechecks current Staff before rotating cookies. Logout records the session ID as revoked before attempting provider logout. Failure to persist required revocation returns an error; local cookies are cleared.

## Invitations

An authorized employees.manage caller creates an Employee-default basic test profile. Current role/grant state is authoritative. Ordinary Admin may not edit/invite privileged profiles. Invitation preparation serializes Staff state and revokes earlier pending invites. New Auth identities use the native /invite endpoint with a server-only administration key. Existing pending identities receive a native recovery link to the invitation callback; real provider resend behavior must be tested in the local inbox.

Email templates carry TokenHash in the fragment. The acceptance page removes the fragment from browser history and keeps the credential only in component memory until POST. GET never consumes the token. The server verifies it with Auth, checks the expected Staff/Auth/email/state, updates the password, and atomically consumes/link-registers through a user-scoped SQL function. Role/grant fields are not accepted. No raw provider credential, token hash bearer value, access token or refresh token is stored in application database tables. Native Auth handles secret hashing.

Provider verification/password update and application acceptance are separate operations; a later denial can leave a changed Auth password but cannot grant Staff access. The pending/revoked profile remains blocked by RLS. Test failure/retry/revocation races rather than claiming a cross-service transaction.

## Recovery

Recovery request returns the same generic response for missing/invalid/inactive accounts and provider errors. Callback credentials are verified before the password update. A current active registered Staff is still required. The completion RPC moves the identity's session cutoff forward, then provider global logout is attempted and cookies cleared. User signs in fresh. This prevents pending invitation users from bypassing onboarding through generic recovery.

## Security administration and auditing

No privilege assignment endpoint or normal Admin security controls exist. /api/security/* denies and audits. Future custody requires separately configured authority, MFA and independent approval checks; no person is hardcoded. Successful changes and RPC denial results persist audit events. API privileged validation failures use an independent audit RPC; if required logging fails the request stays denied with an error. Native direct-table privilege errors need database logging, which remains unconfigured.

## References

Supabase Auth API specification: https://github.com/supabase/auth/blob/master/openapi.yaml
Email template variables: https://supabase.com/docs/guides/auth/auth-email-templates
Session IDs and revocation: https://supabase.com/docs/guides/auth/sessions
RLS: https://supabase.com/docs/guides/database/postgres/row-level-security

Provider endpoint contracts and migration behavior still require actual local integration testing. This document describes code, not verified service operation.
