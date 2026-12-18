# Changelog

## 0.1.0 — December 15, 2026

Established Phase 0 repository and private Sites project. Added Next.js/TypeScript workspace shell, responsive navigation, employee profile concept, independent operational-role/additional-permission explanation, sign-in screen preview, knowledge entry point with illustrative branches, attendance/time-off/calendar/balance entry points, desktop search and downloadable architecture documents.

Added proposed PostgreSQL schema skeleton and pure permission-specification tests. No database was changed, no production employee records were used, no operational attendance functions were implemented and no external service was connected. Package registry DNS failed; matching local dependencies were reused for the build. Site registration succeeded, but the source push failed because the Git host could not be resolved. The Site remains unpublished. See REVIEW.md for observed verification and limitations.

## Phase 1 prerequisite review — December 16, 2026

Reused existing Site and retried source opening with fresh credentials. Git host DNS still fails; Site remains unpublished. Reviewed the Phase 0 schema, static runtime and available company connections. Added PHASE1_READINESS.md, ENVIRONMENTS.md, AUTHENTICATION_DESIGN.md, SECURITY_CUSTODIAN_SETUP.md and PHASE1_TEST_MATRIX.md. Production authentication implementation is blocked by the explicit infrastructure/ownership prerequisites. No auth controls, migrations or Phase 1 security tests are reported complete. Existing untracked extracted source directory was left untouched.

## Phase 1 hold confirmed — December 16, 2026

Recorded the user's GQ-owned Vercel decision and pending company authorization for GitHub, isolated Supabase environments, Initial Security Custodian and Independent Setup Approver. Explicitly prohibited personal ownership of company infrastructure. Updated readiness, environment, architecture, decision and provisioning documents. Documentation only; no infrastructure creation, authentication/RLS/migration/grant implementation or deployment.

## 0.2.0-dev — development identity implementation

Implemented Next server routes and protected workspace, user-scoped Auth/data adapter, strict API validation, sign-in/out/refresh, native invitation/recovery handling and basic People & Access UI. Added identity-only PostgreSQL migration with private identity/grant/session state, default-deny RLS, narrow Staff/invitation RPCs and audit events. Added loopback-only synthetic fixtures, local Supabase configuration/mail templates, handler tests, direct SQL tests and HTTP integration harness. Security assignment remains disabled and formal appointments deferred per the user's revised development direction. No hosted resources, real employee data or production authentication were introduced. Actual Supabase/PostgreSQL/browser verification remains pending.

## Repository-only routine documentation

Removed automatic build-time documentation duplication and source-archive generation. README.md and REVIEW.md remain maintained in place; complete execution summaries are delivered in chat. Historical generated artifacts are retained without regeneration. No authentication, authorization, migration or deployment behavior changed.

## Identity & Access validation preflight

Inspected the development environment before changes. Confirmed Node/npm and pinned direct dependencies; found missing Docker/Supabase/PostgreSQL tooling and local configuration, and confirmed loopback binding blocked by EPERM. Reran 33 handler/policy tests and strict TypeScript successfully. Integration guard exited 2 before any actual service test. Updated README.md, REVIEW.md and TESTING.md; no application, migration or feature changes, remote database access, stack substitution or deployment.

## Identity & Access local validation completed — December 16, 2026

Completed local validation of the 0.2.0-dev Identity & Access implementation. Started the disposable local Supabase stack, applied the identity migration, created synthetic development fixtures, and verified the actual local Auth, PostgreSQL, RLS and Next.js HTTP integration paths.

Results:
- 33 handler and permission tests passed.
- 33 PostgreSQL/pgTAP assertions passed.
- 10 HTTP integration tests passed against the local Supabase and Next.js services.
- Strict TypeScript check passed.
- Next.js production build passed.
- npm audit reported zero vulnerabilities.

Corrected local Supabase Auth configuration: email authentication is enabled while public signup remains disabled. Corrected the local SMTP configuration for the installed Supabase CLI. Updated Next.js to the exact version 16.5.2 and generated a package lockfile. Added local Supabase temporary and branch metadata to .gitignore.

All database and Auth validation used the disposable local development stack and synthetic test identities. No production database, real employee identities, hosted Supabase resources or company infrastructure were used.

Remaining acceptance gates: full email invitation and recovery flow in a browser, concurrency and multi-tab session behavior, desktop/mobile UI review, and formal company infrastructure/security setup before real employee onboarding. No production deployment or real employee acceptance is claimed.
