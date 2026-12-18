# GQ Operations Hub — development identity milestone

Next.js App Router + TypeScript, Supabase Auth and PostgreSQL. Version 0.2.0-dev. The current user instruction authorizes development with synthetic data and postpones formal custodian/approver designation. Production authentication and real employee onboarding remain unapproved.

## Current result

The Application Shell includes a protected workspace and Employee Management. Supabase migrations define authorization, RLS, account linkage, invitation states, session revocation and audit events. Alternate invitations verify the recipient first and use Supabase to finish account setup through the primary inbox. Security administration remains disabled. See [TESTING.md](TESTING.md) and [ENVIRONMENTS.md](ENVIRONMENTS.md) for validation and staging setup.

## Local setup

1. Install Node 22.16+, Docker, the Supabase CLI and psql in an environment with package/Docker network access. Run `npm ci` to install the locked dependencies.
2. Start the disposable local Supabase stack with `supabase start`. Inspect its configuration with signup disabled. `supabase db reset` applies the development migration to the LOCAL stack; verify the target before executing. Do not link/reset a remote project.
3. Copy `.env.example` to ignored `.env.local`. Set the local stack keys and `SUPABASE_DB_URL` for your disposable stack, and set a disposable `GQ_TEST_PASSWORD` of at least 14 characters.
4. Run `npm run dev:fixtures` once against a fresh local stack. This creates only reserved @gq.example.test identities, test Employee/Manager/Admin combinations and synthetic records. It does not create a custodian or grant privileges in application code. The helper refuses nonlocal Auth/database URLs.
5. Run `npm run dev` and open http://127.0.0.1:3000. Sign in with a fixture email and the supplied test password. Local email inbox: http://127.0.0.1:54324. No production resources or formal company appointments are needed for these disposable local tests.
6. Run `npm test`, `npm run typecheck`, `npm run build`, `supabase test db`, and `npm run test:integration` with the Next server running. The last two require actual local services. They must pass before backend security is considered verified.

## Routes and source

| Path | Purpose |
| --- | --- |
| /login, /accept, /recover | Development authentication interfaces |
| /workspace | Server-protected workspace |
| /workspace/employees | Employee Management for authorized Staff |
| app/api/[...path]/route.ts | Next Node runtime adapter and HttpOnly cookie handling |
| lib/server/ | Strict input validation, Auth HTTP adapter, current identity and request handlers |
| components/identity/ | Sign-in, recovery, acceptance, protected workspace and Staff interface |
| supabase/migrations/ | Identity, invitation, and staging email migrations; keep the older Phase 0 proposal as documentation |
| supabase/tests/ | PostgreSQL/RLS tests for a fresh, disposable local database |
| tests/ | Unit tests and handler/policy tests using injected provider responses |
| tests/integration/ | Actual Next/Supabase HTTP tests requiring local fixtures |
| scripts/seed-development.mjs | Local-only disposable fixture setup |

The Auth adapter uses documented Supabase Auth HTTP endpoints; normal data requests use the user JWT, never the administration key. No new runtime package was needed. Production mode is deliberately disabled. Missing configuration fails closed. Next uses a server standalone build; it is no longer a static export.

GQ-owned Vercel remains the selected hosting approach. Use an isolated, authorized staging environment with synthetic data and leave live alternate invitation delivery disabled until the pilot has explicit approval.

## Documentation and progress reporting

Maintain project documentation directly in the repository, including README.md and REVIEW.md. The historical sample interface and review downloads are retained separately from this publication copy. Keep internal documentation and source archives outside the application's public assets.

Each final execution summary must stand alone in chat: implementation, commands executed, tests passed/failed/not executed, errors and blockers, remaining limitations, Git commit hash, and recommended next step. No download is required to review routine progress.
