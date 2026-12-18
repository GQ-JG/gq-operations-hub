# Development verification

## Executable checks

- npm test: handler and pure permission tests. Handler tests execute the actual request controller but inject deterministic provider responses. They verify request boundaries and credential selection; they do not prove provider authentication or PostgreSQL RLS.
- npm run typecheck: strict TypeScript check.
- npm run build: Next standalone server build; no credentials required to compile, missing config fails closed at runtime.
- supabase test db: actual pgTAP tests in supabase/tests/identity.test.sql against the local stack, rolled back afterward.
- npm run test:integration: actual Next HTTP and direct Supabase REST tests with disposable local fixtures. A preflight exits nonzero if environment requirements are missing; this is not a passing integration suite.

## Local sequence

Follow README local setup. Apply migration only to the disposable local stack. Seed synthetic users once, start Next, run SQL tests and then HTTP integration tests. Reset the local stack to clear fixtures. Never target a production or personal hosted database. The fixture and HTTP-test helpers refuse nonlocal URLs.

Integration tests cover unauthenticated access, disabled signup, active Staff linkage, role/security mutation denial, Admin profile creation, independent Manager/Admin capabilities, RLS peer/team/article boundaries, and old-session rejection after deactivation/reactivation. SQL tests cover valid, expired, revoked and reused invitations with real policy execution.

The full native email -> callback -> provider token -> Next acceptance flow remains a required end-to-end gate. Check first invite, resend using recovery for an existing Auth identity, concurrent revoke/accept, expired provider token, double clicks, scanner GET safety, reset/recovery, refresh rotation and multi-tab behavior. Do not infer these from unit stubs. Cross-system delivery/password-update failures cannot be one PostgreSQL transaction and need replay/failure testing.

For browser review inspect desktop/mobile, keyboard controls, invitation form token stripping, disabled configuration state, protected navigation, People controls and error/status feedback. No screenshot is evidence of authentication/RLS by itself.

Original 18-case acceptance requirements remain in PHASE1_TEST_MATRIX.md. Its old blocked-implementation header is superseded: development implementation is authorized, but all actual provider/database acceptance results remain pending. See REVIEW.md for observed commands and limitations.

## Historical validation attempt — superseded

The environment-blocked results in this section describe an earlier preflight only. They were superseded by the successful local validation recorded in the section immediately below. Do not treat those earlier tooling and integration blockers as the current environment state.

## Latest validation attempt

The Identity & Access preflight reran npm test (33 passed, 0 failed, 0 skipped) and npm run typecheck (passed). Direct dependency resolution passed. The integration environment guard exited 2; no real integration cases ran. Docker/Supabase CLI/psql and local configuration are missing, and a loopback-listener probe failed with EPERM. Docker daemon-running state and pgTAP installation remain unverified. No database, fixture, RLS, live Auth or browser test was attempted. This is an environment-blocked validation milestone, not verified backend security. Detailed evidence and unblock requirements are in REVIEW.md.

## Latest completed local validation — December 16, 2026

The previous environment-blocked preflight has been superseded by a successful local validation using Docker Desktop, Supabase CLI and PostgreSQL tooling on the development machine.

### Executed results

| Check | Result |
| --- | --- |
| npm test | 33 passed, 0 failed |
| supabase test db | 33 pgTAP assertions passed |
| npm run test:integration | 10 passed, 0 failed |
| npm run typecheck | Passed |
| npm run build | Passed |
| npm audit | 0 vulnerabilities |
| Local Next.js development server | Started successfully on 127.0.0.1:3000 |

Total automated tests passed: 76 (33 handler/policy + 33 SQL/pgTAP + 10 HTTP integration).

### What was actually verified

- The identity migration was applied to the disposable local PostgreSQL database.
- RLS was enabled and the expected policies and function grants were inspected.
- Synthetic Auth identities and Staff fixtures were used for HTTP integration tests.
- Active, inactive and orphan identity behavior was tested.
- Public signup remained disabled while email/password authentication worked.
- Direct role/security mutation attempts were denied.
- Admin and Manager capabilities were tested independently.
- Peer/private-record, team-scope and restricted-article access boundaries were tested.
- Deactivation invalidated an existing session; reactivation did not revive the old JWT.
- pgTAP invitation lifecycle and policy assertions passed.

### Remaining tests and acceptance gates

The following are NOT included in the 76 passing automated tests and remain pending:

- Full email delivery, invitation callback, token exchange and acceptance in a browser.
- Invitation resend and recovery using an existing Auth identity.
- Concurrent invitation acceptance/revocation and double-click behavior.
- Expired provider tokens, password update failure/retry, refresh rotation and multi-tab sessions.
- Email scanner GET safety and browser navigation/token-stripping behavior.
- Desktop/mobile, keyboard and accessibility review of the actual UI.
- Formal company infrastructure ownership and security authority before real employee onboarding.

All completed tests used local development services and synthetic identities. They do not establish production readiness or replace the remaining browser and operational acceptance gates.
