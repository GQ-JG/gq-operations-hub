# Current development authorization

The latest user instruction supersedes the earlier formal implementation hold. Development code and synthetic local testing are authorized now; formal custodian/approver appointments may wait. Production authentication, real employee data and personally owned hosted resources remain prohibited. See README.md and REVIEW.md for current implementation and verification limits. The earlier prerequisite investigation below is historical evidence, not the current development gate.

# Phase 1 prerequisite review

December 16, 2026. Status: **blocked before authentication implementation**.

The user accepted Phase 0 and authorized Phase 1 subject to explicit infrastructure prerequisites. This report records checks and preparatory design only. It is not the Phase 1 completion report.

## Observed state

| Check | Evidence | Result |
| --- | --- | --- |
| Reuse existing Site | Existing private review Site was identified and retained | Preserved separately from this publication copy |
| Deployment | current_live_url and current_preview_url are null | Unpublished |
| Source synchronization | The historical review hosting endpoint was unreachable | No remote commit verified during the original preflight |
| Package installation connectivity | registry.npmjs.org DNS resolution fails | Clean dependencies cannot currently be installed |
| Existing source | Local Git baseline 105db22; Next.js 16.2.6, React 19.2.6 | Reviewable locally; remote publication unverified |
| Server runtime | next.config.ts has output: export; Sites manifest maps static.directory to out | Static only; incompatible with server auth as configured |
| Connected company resources | Available-workspace-connections returned an empty list; no Supabase/GitHub/Vercel tool available | Ownership and access not established |
| Separate environments | No verified company project references or deployment environments supplied | Not established |
| Initial custodian | No designated company identity or independent provisioning approver supplied | Not established |
| Local database test tooling | No psql, docker or supabase executable found at the checked common paths | No database integration harness established; this is not an exhaustive machine inventory |

This document records the original Phase 1 readiness review. The historical sample interface, source archive and review downloads are preserved with the original local project and omitted from the publication copy. See README.md for the current application and development setup.

## Inputs needed to clear the gate

1. Restore workspace DNS/network access to the Sites Git host and npm registry. The agent cannot change this sandbox's network permissions. Retry source opening/synchronization with the same Site ID after connectivity is restored.
2. Provide the GQ-owned reviewable repository URL and access. Either make the existing Sites remote reviewable to the company or establish a company-owned GitHub remote. Confirm its owner and default branch; do not assume a personal logged-in account belongs to GQ.
3. Provide Supabase organization and project links for development, staging and production, with ownership confirmed by a company owner. Local development may use an isolated local Supabase stack once supported. Never share service keys or database passwords in chat.
4. Establish and verify the approved GQ-owned Vercel project after company authorization. The hosting approach is decided; project creation/ownership/access remain pending. Do not use personal ownership or substitute another runtime.
5. Name the initial custodian and an independent setup approver. Define a second authorized security actor for dual-control changes and recovery. No permanent authority is hardcoded in application source.
6. Store environment-specific secrets through the chosen host's secret manager and verify staging email delivery, allowed callback URLs, disabled signup and database access.

## Safe preparatory work completed

Reviewed the Phase 0 schema and permission architecture. Documented the required schema changes, invitation/session authorization design, controlled custodian provisioning plan, environment contract, and an 18-case endpoint/direct-database security test matrix. These are plans, not implemented controls.

No authentication source changes, migrations, policy deployments, invitations, employee records, grants, provider configuration, or attendance features were introduced. No secret was written to disk or displayed. No real authentication screenshots or working URL exist to deliver yet.

## Resume order

Clear infrastructure and ownership gates → synchronize the accepted baseline → establish server runtime and isolated test environments → implement identity migrations/RLS and invitation service → implement People & Access and separate security administration → run endpoint plus direct Supabase tests → review staging email/MFA/recovery and screenshot real interfaces → deploy and verify the returned URL → produce the full Phase 1 report.

Do not report the four Phase 0 pure policy tests as Phase 1 security verification. The Phase 1 tests remain unexecuted.

## Company authorization update — December 16, 2026

The user selected the **GQ-owned Vercel approach**. This approves the architectural direction only; it does not authorize creating infrastructure under an employee or agent personal account.

| Prerequisite | Authoritative status | Required confirmation |
| --- | --- | --- |
| Next.js server hosting approach | GQ-owned Vercel selected | Company-authorized team/project and access still pending |
| GitHub repository | Pending creation or confirmation | GQ ownership, repository URL, authorized access |
| Supabase organization and development/staging/production projects | Pending creation or confirmation | GQ ownership, isolated project references, authorized access |
| Initial Security Custodian | Pending formal designation by GQ ownership | Approved identity and scope |
| Independent Setup Approver | Pending formal designation | Independent authorized identity and approval record |
| Source synchronization | Last observed blocked on Git-host DNS | Successful synchronization; no new retry in this update |

Phase 1 remains blocked before authentication implementation. Allowed work is documentation and architecture review. Do not implement or deploy authentication, RLS, migrations or security grants until the required infrastructure and authorization are confirmed. Do not create company resources under personal ownership. Keep the existing Site; do not create another.
