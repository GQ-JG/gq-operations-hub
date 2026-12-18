# Implementation status

| Area | Development implementation | Verification / pending |
| --- | --- | --- |
| Sign-in/out | Native Auth HTTP calls, current Staff check, HttpOnly cookies, revocation RPC | Handler contracts tested; actual Auth service run pending |
| Session validation/refresh | Verified /user + live database actor, cookie refresh, one client retry | Multi-tab/provider refresh integration pending |
| Invitation onboarding | Native email invite/recovery-resend, identity-bound state, atomic acceptance, expiry/revoke/reuse checks | SQL and email end-to-end tests not executed |
| Account recovery | Generic request response, native verification, password update, all-session cutoff | Real provider/password-change replay tests pending |
| People & Access | Basic test profile create/edit/activate/deactivate, registration/invitation status, send/resend/revoke UI | No actual connected browser verification |
| Roles/permissions | Live database resolution, allowlisted mutations, default-deny RLS | Engine tests prepared, not run |
| Restricted KB access | Minimal policy/test boundary | No KB management/publication module implemented |
| Security administration | Explicitly disabled routes, private future state, provisioning runbook | MFA/dual-control implementation and formal configuration deferred |
| Audit | Transactional successful/RPC-denied events, separate API-denial event | Direct database rejection audit still needs provider logging |
| Attendance / Time off / Operations / AI | No implementation | Outside Phase 1 |

Production resources, hosted deployment, real employee onboarding and formal security appointments remain deferred. Development implementation is authorized independently of those formalities. Next step: run isolated local Supabase and verify this code against actual Auth/PostgreSQL and the email inbox; resolve failures before internal testing.
