# Phase 1 security test matrix

Status: development handlers and SQL tests implemented; **0 actual provider/database integration cases executed**. The API handler unit suite uses injected provider responses and is reported separately in REVIEW.md. Neither those tests nor the original Phase 0 pure functions prove RLS or native email flow correctness. The matrix below remains the actual-service acceptance checklist.

Use isolated development/staging Supabase projects with synthetic Staff/Auth identities. Exercise actual Next endpoints and direct Supabase PostgREST/RPC access with anon and individual user JWTs. Test fixture setup may use privileged credentials; assertions must use the intended unprivileged identity. Do not mock RLS or provider invite behavior for integration acceptance.

| # | Required case | Server assertion | Direct provider/database assertion |
| --- | --- | --- | --- |
| 1 | Unauthenticated protected access | Protected page redirects; API 401; no record leakage | Anon REST and RPC cannot read protected rows or mutate |
| 2 | Public registration unavailable | No signup UI/route; unsupported creation request denied | Provider signup, anonymous and unintended OAuth creation disabled |
| 3 | Valid invitation | Existing Staff linked once; correct verified identity; acceptance audited | Only authorized narrow acceptance path succeeds; no arbitrary linking UPDATE |
| 4 | Expired invitation | Generic denial; no completed onboarding | Consumption function denies elapsed expiry; provider expiry also tested |
| 5 | Revoked invitation | Generic denial even with otherwise valid provider session | Revoked invite cannot link via RPC/direct writes |
| 6 | Reused invitation | Sequential and concurrent replay denied; exactly one acceptance | Unique/CAS boundary prevents second link; expired provider credential fails |
| 7 | Self role modification | Employee role payload rejected | Employee UPDATE/RPC cannot change role |
| 8 | Self Admin grant | Employee request denied and failure audited | Grant table/RPC cannot self-insert or escalate |
| 9 | Admin creates basic profile | Allowlisted fields succeed; default Employee; no account auto-created | Authorized narrow function succeeds; arbitrary protected column writes denied |
| 10 | Admin assigns Manager | Embedded role payload and security endpoint denied | Direct role update/RPC denied |
| 11 | Admin grants permissions | Security payload and request denied | Grant/custodian/team-assignment mutations denied |
| 12 | Employee + Admin manager operation | Authorization-only team capability probe denied | Team-scoped protected fixture rows remain inaccessible |
| 13 | Manager + Admin combined access | Own explicit team and basic administration succeed independently | Assigned team/basic allowed fields succeed; unrelated team denied |
| 14 | Deactivated identity | Existing access/refresh sessions lose application access; reactivation does not revive old sessions | Old JWT cannot read rows or invoke protected functions; refresh revocation verified |
| 15 | Peer private records | Guessed employee IDs fail without revealing existence | Peer data, joins, revisions, views and RPC denied |
| 16 | Unassigned team | Manager cannot read/manipulate unrelated team scope | Direct unassigned-team queries denied |
| 17 | Direct RLS coverage | API behavior matches database policy | Check all exposed tables/views/functions, anon/authenticated privileges and mutation paths |
| 18 | Restricted article | kb.manage alone never returns restricted content | Article/revision/audience joins require current authorized audience |

Additional required tests: AAL1 custodian denied and AAL2 allowed; requester cannot approve own change; target cannot self-grant; revoked grants take effect under old JWT; email/relink/deactivation cannot indirectly take over a privileged account; arbitrary Auth user cannot bind to Staff; acceptance after concurrent revocation; failed email dispatch and safe resend; current grants revalidated at dispatch; public-key service access cannot inspect invitation digests; reset responses avoid enumeration; callback cannot redirect off-origin; CSRF and rate limits; session refresh across multiple requests/tabs; logout rejects replay; audit denial persists after rejected transaction; secrets absent from client build/logs; isolated projects and safe migration rollback/forward repair.

Manager capability probes must be implemented as identity/team authorization fixtures only. Do not add attendance operations to satisfy authorization tests.

Capture exact command, environment project reference, source commit, migration version, provider configuration, pass/fail counts and cleanup result. Fail deployment acceptance if any required security case is missing, skipped or failing. Screenshots document actual working UI only after real backend tests pass; screen appearance is not security evidence.
