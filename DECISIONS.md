# Technical decisions and feasibility

Dated December 15, 2026. Architecture proposed for review; no paid external account was opened.

## Next.js / TypeScript

Adopt the requested direction. App Router supports a static foundation now and a server runtime later. The current export cannot execute server authorization, SSR session checks or mutation handlers. Move to a compatible server deployment before real records. Plain React/TypeScript modules and SQL keep core logic portable. Framework upgrades require tests; pinned versions here reflect available local dependencies, not a claim that they are the latest secure production release.

## PostgreSQL / Supabase

Recommend managed Supabase for conventional Auth and PostgreSQL with RLS. Advantages: transactions, relational reporting, migrations, standard SQL and exportability. Costs: hosted quotas, operational dependency, Auth/storage migration work if leaving. Alternative: self-managed PostgreSQL plus an identity provider, with greater operations and backup burden. D1 would simplify Sites hosting but changes the SQL database; not selected. Treat vendor-specific auth/storage in adapters.

## Hosting and version control

Use Sites owner-private hosting for this review. Source is in local Git; the Sites Git remote is configured but the initial push was blocked by DNS. It is not on GitHub. Proposed operational hosting is Vercel Pro or a compatible Node provider, with GitHub source/CI under GQ ownership. Deployment portability must be tested in Phase 1; do not imply a backend already exists on this static Site.

## Estimated recurring cost, USD

Planning estimates for a small internal app, excluding tax, engineering, domain, email/SMS, monitoring, storage overages and AI usage. Checked official provider pages December 15, 2026; prices may change.

| Scenario / service | Estimate | Assumption |
| --- | --- | --- |
| Phase 0 review | No external paid services provisioned | Sites plan costs not assessed by these tools |
| Supabase production | From $25/month | Pro, first Micro project included; usage can add cost |
| Separate staging Supabase project | From $10/month additional | Same Pro organization, Micro compute; usage extra |
| Vercel production hosting | From $20/month | Pro base fee; paid seats and resource usage may add cost |
| Production + separate staging | About $55/month starting baseline | $25 + $10 + $20, before extra seats/usage |
| Development-only database | $0 within Free limits | May pause after inactivity; not a production reliability plan |

No automatic workflow-action fees are part of the application architecture, but hosting, database, API and compute usage still have limits and costs. Vercel Hobby is for noncommercial personal use, so do not budget it for GQ production. Set budget alerts and review actual usage before increasing spend. Employee app users are distinct from paid Vercel developer seats.

Sources: https://supabase.com/pricing ; https://vercel.com/docs/plans/pro-plan ; https://vercel.com/docs/plans/hobby . Supabase Pro includes daily backups retained seven days; independent recovery testing is still required.

## Initial security model

Invite-only identities, active-employee checks, default-deny RLS, narrow server-side mutations, independent security-grant authority, scoped team access, and immutable audit transactions. Keep secrets outside Git/browser, validate inputs, redact sensitive logs, set secure cookies and CSRF protections, protect endpoints against abuse, and test revocation and IDOR. Supabase policy design must be implemented and tested before data import.

## Intentionally deferred

No real authentication, database, employee CRUD, attendance/time-off implementation, approved procedures, AI, migrations or integrations. No assumption of leave allowances, rounding, partial-day or approval policies. Confirm those from the established Zite system before Phase 2. Local dependency reuse unblocks this milestone, but a clean install, committed lockfile, vulnerability review and CI remain gates before production.

## Hosting decision confirmed — December 16, 2026

The user selected GQ-owned Vercel for Phase 1. Repository and Supabase organization/projects await company creation or confirmation; security custodian and independent approver await formal designation. Do not use personal ownership or provision resources without required company authorization. This decision does not clear the implementation gate. No authentication, RLS, migrations, security grants or deployment is authorized while the prerequisites remain unconfirmed.

## Development simplification — latest user direction

Proceed with development implementation and synthetic local tests under the user's review. Formal Security Custodian/Independent Setup Approver designation is postponed until the core application is stable and ready for internal testing. Earlier blanket implementation holds are superseded for development. Retain real backend authorization and separate operational/additional grants. Security administration remains unavailable until it is correctly configured; no hardcoded authority or informal self-grant shortcut. Production/real employee onboarding and personally owned company infrastructure remain disallowed.

Next now uses a standalone Node server build, not static export. Supabase Auth is called through its HTTP API to avoid introducing an unavailable SDK dependency in this environment. This is a maintainable adapter with integration tests prepared; native endpoint behavior remains unverified until local Supabase runs. No dependency version or company hosting ownership changed.
