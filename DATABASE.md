# Development database implementation

Migration: supabase/migrations/202612160001_identity.sql. Written for isolated Supabase PostgreSQL. **Not applied or executed in this workspace.** The earlier database/proposals/schema.sql remains historical design and must not be applied wholesale.

| Schema / entity | Purpose |
| --- | --- |
| public.staff | Basic test profile, server-default Employee role, active and registration state |
| gq_private.identities | Unique Staff/Auth link and sessions_revoked_before cutoff |
| gq_private.permissions | Explicit independent additional grants |
| gq_private.custodians / security_change_requests | Future restricted authority/state; no public grant API, no custodian seeded |
| gq_private.invitations | Expected Auth identity, sending/sent/failed/accepted/revoked states, expiry and issuer |
| gq_private.revoked_sessions | Immediate per-session denial even while JWT remains cryptographically valid |
| gq_private.audit_events | Minimal append-only actor/action/outcome evidence, no raw tokens or PII payload |
| public.teams + private membership/manager joins | Explicit team supervision boundaries |
| public.staff_private | Synthetic protected note fixture for own/team scope tests |
| public.kb_articles + private role/group joins | Minimal content visibility boundary only |
| gq_private.settings | Configurable invitation TTL, security_enabled=false |

All tables have RLS enabled. Public table SELECT policies enforce active registered identity and live sessions. Private tables have no caller policies or direct grants. Authenticated callers get only selected helpers and public RPCs. No anon profile/table/function access is granted. Direct Staff/security mutations are revoked; API-hidden fields are also inaccessible through direct SQL/PostgREST writes.

## Authorization and mutations

current_staff_id checks auth.uid against the unique identity link, active registered Staff state, the signed session_id against auth.sessions, per-session revocation and the identity session cutoff. Operational roles/permissions are read from current database rows. Reactivation retains the cutoff, preventing an older JWT from reviving.

hub_staff_create takes basic fields only and defaults Employee. hub_staff_update allows basic name/department/activation for unprivileged other Staff only. Normal Admin cannot edit Manager, additional-grant or custodian targets. Work email is immutable after profile creation in this version. No normal Admin function can assign roles, grant permissions, set team supervision or enable security administration.

Invitation preparation locks the Staff row, revokes earlier pending invites and reserves a new record. Delivery finalization verifies current authorization and the expected Auth identity/email. Acceptance locks Staff then invitation, validates the native authenticated identity and verified email, and atomically links Staff/marks accepted without changing role or grants. Native credential hashing is owned by Supabase Auth; application tables store no invitation token, token_hash bearer credential, access token or refresh token.

Successful mutations and RPC denials commit minimal audit events. API authorization denials use a separate user-scoped audit RPC. Revoked privileges and inactive users deny subsequent protected access. Raw direct DML privilege errors are not automatically persisted by this migration; configure/verify provider database auditing before internal/production acceptance.

## Test execution

supabase/tests/identity.test.sql uses pgTAP with synthetic rows in a rolled-back transaction to exercise actual RLS, grant protection, invitation states, deactivation and revocation boundaries. It has not been run here because the local Supabase/PostgreSQL toolchain is absent. Do not describe RLS as verified until it passes against the real engine.
