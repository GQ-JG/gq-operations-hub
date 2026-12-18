# Development identity milestone review

## Identity & Access validation preflight — December 16, 2026

Status: **local stack cannot run in the current workspace**. Environment inspection was completed before any changes; only documentation was changed afterward. No features or application/database code were changed.

| Requirement | Observed result |
| --- | --- |
| Node / npm | Available: Node v22.16.0, npm 10.9.2 |
| Docker CLI / Desktop | No executable in PATH or checked standard locations; /Applications/Docker.app not found |
| Local Docker daemon | Cannot query without Docker CLI; no standard sockets found at /var/run/docker.sock or the user's .docker/run / .docker/desktop paths; no DOCKER_HOST or DOCKER_CONTEXT configured. Daemon-running status is unverified, not asserted stopped |
| Supabase CLI | No executable in PATH or checked standard locations |
| PostgreSQL test tooling | psql, pg_prove, pg_config, postgres and initdb not found in inspected locations; no common Postgres.app, libpq or pgTAP installation found. Database pgTAP extension availability cannot be checked without the stack |
| Project dependencies | All seven declared direct dependencies resolve at pinned versions; npm ls exits 0. node_modules is a symlink to an existing local project's dependencies, not a clean project installation |
| Reproducibility | No npm/pnpm/Yarn lockfile present; clean dependency installation not verified |
| Environment | .env, .env.local, .env.development and .env.development.local absent; all eight required runtime/fixture variables absent from the inspected environment |
| Local networking | Temporary loopback-listener probe fails: listen EPERM: operation not permitted 127.0.0.1, even using an ephemeral port |

Missing variables: APP_ENV, GQ_TEST_DATA_ONLY, APP_ORIGIN, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY, SUPABASE_DB_URL and GQ_TEST_PASSWORD. Presence/validity was inspected without printing credential values. No endpoint URL was configured and no database connection was made.

### Commands and observed results

- git status --short / git log: inspected the baseline and preexisting untracked extracted source directory; left it untouched.
- node --version / npm --version: versions above.
- command -v plus Node filesystem probes: checked tool executables, app paths and local Docker socket metadata. The initial shell path listing failed on an unmatched PostgreSQL glob; repeated with deterministic filesystem probes and completed successfully.
- node --env-file-if-exists=.env.local: inspected file/key presence and local-target validity without revealing values; missing configuration confirmed.
- npm ls next react react-dom typescript @types/node @types/react @types/react-dom --depth=0: passed, pinned versions resolved.
- npm test: **33 passed, 0 failed, 0 skipped**. These execute handler/policy tests with injected provider responses, not actual Auth/PostgreSQL integration tests.
- npm run typecheck: **passed**.
- Node loopback-listener probe: **blocked with EPERM**, probe created no working listener.
- node --env-file-if-exists=.env.local scripts/check-integration-env.mjs: **exited 2**, missing local configuration/fixtures. No HTTP integration test case ran.
- git diff --check: **passed**.

Not executed: Supabase start/reset, identity migration application, fixture creation, PostgreSQL/pgTAP tests, direct RLS checks, live sign-in/invitation/recovery/session/activation tests, browser inspection or screenshots. No build rerun was needed for this documentation-only milestone; the previous passing build is not a new result. No architecture substitution, installation, remote/production database access, infrastructure provisioning or deployment was attempted.

### What is needed next

Use an execution environment with Docker available and a verified running LOCAL daemon, Supabase CLI, psql, permission to bind local ports, and access to obtain required development dependencies/container images. Start the disposable stack, populate ignored local configuration from its local keys, provide a disposable test password, confirm every target is loopback, then resume the documented migration/fixture/SQL/HTTP/browser sequence. Confirm pgTAP through the actual local stack before reporting its tests available. Formal custodian appointments remain deferred and are not the blocker.

## Prior development milestone record

Version 0.2.0-dev. Development authorized by the latest user instruction; formal security appointments deferred. **Not complete or ready for real employee/internal acceptance yet.**

## What changed

The former static shell now has a Next standalone Node runtime. Added /login, /accept, /recover, protected /workspace, a current-identity API, sign-in/out/refresh, basic Staff create/edit/activation, invitation status/send/resend/revoke, native token confirmation and account recovery. People & Access does not expose operational-role/grant controls. Security administration is explicitly unavailable. Phase 0 sample screens remain separately labeled at /review-shell and contain no protected data.

A development PostgreSQL migration implements Staff/Auth linkage, current grant/team lookup, invitation state and atomic consumption, session revocation, default-deny RLS, minimal restricted-article visibility and audit events. No attendance or time-off tables/functionality were added. Formal future custodian provisioning stays documented; no permanent security identity is hardcoded or provisioned.

## Source and schema

Application: app/, components/identity/, lib/server/, next.config.ts. Database: supabase/migrations/202612160001_identity.sql. Configuration and inbox templates: supabase/config.toml and supabase/templates/. Tests: tests/api.test.ts, tests/permissions.test.ts, tests/integration/identity.test.ts and supabase/tests/identity.test.sql. Local fixture setup: scripts/seed-development.mjs. Development instructions and security/environment documents are updated in repository root. Older prerequisite reports are marked historical/superseded.

No migration was executed in this workspace. No employee/Auth identities or provider resources were created. Fixtures are only runnable against an explicitly configured loopback stack and use reserved .test addresses. No Brian/Jessica accounts were created.

## Verification

- Handler/policy suite: 33 tests passed in the final verification pass. Handlers execute real controller code with injected provider responses; these are not real Auth/RLS integration results. This is controller/policy evidence only.
- Strict TypeScript check: passed in final verification.
- Real Supabase HTTP tests and PostgreSQL/pgTAP policy tests: prepared but not executed; local service tooling/credentials are not available.
- Clean install/lockfile validation remains blocked by npm registry DNS. Compatible existing local dependencies are reused; no new runtime dependency was added.
- Existing Sites Git host DNS remains a known unresolved limitation; no new publication is claimed. The same Site ID is preserved. No Vercel or Supabase company infrastructure was created or substituted with personal ownership.

## Security limits before acceptance

The migration is unexecuted, so real RLS semantics, grants and SQL correctness are not verified. Native invitation/resend email callbacks, expiry, concurrent consume/revoke, password update failure/retry, refresh rotation, multi-tab sessions and recovery need real provider testing. The email templates and local CLI configuration need startup validation. Process-local rate limiting is development defense only, not distributed production protection. Raw database privilege rejections still require provider audit logging. MFA/dual-control security administration is deliberately not implemented/enabled. This is not a production release or a claim of complete authentication.

## Next concrete test step

Use the documented disposable local Supabase stack with the user's review: start services, apply the migration locally, create synthetic fixtures, run pgTAP + Next/Supabase HTTP tests, exercise the email inbox flow and browser interfaces, and fix any observed failures. Formal company security appointments do not block this development test step. Before real employee/internal onboarding, establish company resources and configure the required security administration properly.

## Final observed commands

| Command | Result |
| --- | --- |
| npm test | 33 passed, 0 failed, 0 skipped |
| npm run typecheck | Passed with strict TypeScript |
| npm run build | Passed; /login, /accept, /recover, /workspace and /api/[...path] emitted as dynamic routes |
| npm run test:integration | Preflight exited 2: local test environment/fixtures are missing; no integration cases executed |
| npm run dev | Could not listen: EPERM on 127.0.0.1:3000 |
| git diff --check | Passed |

Consequently no browser screenshots, working preview URL, real Auth email verification or PostgreSQL test results are available. No deployment is claimed. These are remaining runtime/tooling limits, not a requirement to complete formal custodian appointments before further local development.

## Reporting workflow update

Per the user's instruction, ongoing documentation stays in the repository. Removed the automatic prebuild documentation-copy/archive step and its generator. Historical generated artifacts remain untouched. Final milestone responses must include the complete execution summary in chat rather than links to updated files.

This is a build/reporting workflow change only; authentication, permissions and database code are unchanged. Application tests and live integration checks are not rerun for this change. The preceding 33 passing handler/policy tests remain the last application-test result, not a new run. Live Supabase/RLS/browser verification remains pending. Verification for this workflow update: npm run build passed, including TypeScript compilation; git diff --check passed. No automatic documentation or archive generation ran, and historical generated files were unchanged. No new errors or blockers were encountered.

## Historical preflight — superseded by completed local validation

The environment and runtime failures recorded in the historical sections above were subsequently resolved. The completed validation section below is the authoritative record of the current development test state.

## Identity & Access local validation completed — December 16, 2026

Status: **automated local validation passed; browser and operational acceptance remain pending.**

The earlier environment-blocked preflight below is retained as historical evidence. Its tooling/configuration limitations were subsequently resolved on the development machine.

### Environment and configuration

- Node.js v22.16.0 and npm 10.9.2.
- Docker Desktop 4.103.0; Docker Engine 29.10.2; Compose 5.8.1.
- Supabase CLI 3.6.0.
- PostgreSQL client available through Homebrew libpq.
- Local Supabase stack running on loopback ports.
- Local `.env.local` created with development-only configuration and ignored by Git.
- Supabase project remains unlinked; no `supabase link` or hosted database operation was performed.
- Public Auth signup is disabled; email authentication is enabled.
- Local SMTP configuration uses the supported `[local_smtp]` section.
- Next.js pinned to 16.5.2; package-lock.json generated and synchronized.
- `npm audit`: zero vulnerabilities.

### Database and security verification

Applied `supabase/migrations/202612160001_identity.sql` to the disposable local database. Inspected the resulting tables, RLS enablement, policies, SECURITY DEFINER functions and function grants.

The migration creates the identity, Staff, permission, team, invitation, session-revocation and audit structures documented above. Direct access to private schema tables remains restricted; application operations use the intended server-side RPC and user-scoped data paths.

Synthetic development fixtures were created for employee, admin, manager, manager-admin, outside-team, inactive and orphan identity scenarios. No real employee identities were created.

### Automated verification results

| Command | Result |
| --- | --- |
| `npm test` | 33 passed, 0 failed |
| `supabase test db` | 33 pgTAP assertions passed |
| `npm run test:integration` | 10 passed, 0 failed |
| `npm run typecheck` | Passed |
| `npm run build` | Passed |
| `npm audit` | 0 vulnerabilities |
| `npm run dev` | Started successfully on 127.0.0.1:3000 |

Total automated tests passed: **76/76** across handler/policy, SQL/pgTAP and HTTP integration suites.

### Integration behavior verified

- Unauthenticated workspace/API and direct database access are denied.
- Public Auth registration is disabled.
- Active Staff identity can authenticate; inactive and orphan identities cannot access the Hub.
- Direct role and private permission mutation attempts are denied.
- Admin can create Staff profiles but cannot grant privileged roles or permissions.
- Manager scope and Admin capabilities remain independent.
- RLS excludes peer private records and unassigned manager teams.
- Admin does not bypass restricted knowledge article visibility.
- Security mutation endpoints remain disabled, including for Admin.
- Deactivation invalidates an existing JWT; reactivation does not revive that old session.

### Remaining limitations and acceptance gates

The following have NOT been established by the completed automated tests:

- Full email delivery -> browser callback -> provider token -> Next.js invitation acceptance.
- Existing-identity invitation resend and recovery flows.
- Concurrent invitation acceptance/revocation, double-clicks and expired provider tokens.
- Password update failure/retry, refresh rotation and multi-tab behavior.
- Email scanner GET safety and browser token-stripping behavior.
- Desktop/mobile visual and functional review, keyboard controls and accessibility.
- Production deployment, hosted Supabase configuration or real employee acceptance.

The project is **not production-ready**. Before real employee onboarding, GQ must establish company-owned infrastructure and formally configure the required security authority and independent approval process. No personal infrastructure is being treated as company-owned.

### Repository and release state

Next.js is pinned to 16.5.2 in both package.json and package-lock.json. npm audit reports zero vulnerabilities. Local Supabase temporary and branch metadata are excluded through .gitignore.

No GitHub remote has been configured, no commit for this validation milestone has been created, and no deployment has occurred. The current working tree must be reviewed before committing. Local `.env.local`, generated runtime state and credentials must never be committed.
