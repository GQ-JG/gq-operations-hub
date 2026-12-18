# Controlled security custodian provisioning

Future configuration runbook only. The latest user instruction postpones formal Security Custodian and Independent Setup Approver designation until the application is functional and ready for internal testing. This does not block development with synthetic data. No authority is hardcoded or granted; runtime security assignment is disabled. Do not run real provisioning before company resources and designated authority exist. Disposable loopback-only test fixtures are not a custodian bootstrap.

## Initial setup

1. A GQ owner records the environment, designated initial custodian's company identity, scope, and an independent setup approver in a restricted setup record. Verify that the Supabase organization and deployment project belong to GQ.
2. A company-authorized infrastructure operator prepares the isolated environment with public registration disabled. Bootstrap has no public endpoint and is unavailable through normal Admin controls.
3. Establish the named existing Staff profile and invited Auth identity through a controlled administrative path. Default the operational role to Employee; a custodian grant is independent from Employee/Manager and normal Admin permission. Verify email ownership and complete MFA enrollment. Do not grant access based on an email string or unverified metadata supplied by a caller.
4. The operator verifies the expected project reference, the exact Staff/Auth linkage, MFA evidence, and independent owner approval. A one-time migration/admin transaction inserts an explicitly scoped custodian grant and immutable provisioning audit record. Its authority comes from independently approved infrastructure setup, not a user approving their own request.
5. Verify AAL1 is denied, AAL2 plus the exact custodian grant is allowed, ordinary Admin is denied, and self-grant/self-approval attempts are denied at API and direct database layers.
6. Close the bootstrap path: consume its one-time setup state, revoke temporary credentials and document the audit/approval references. A second run must fail. Do not leave a permanent environment email, user UUID, public bootstrap API, or service-key-powered browser interface.

## Dual control and recovery

Runtime privileged requests require a different authorized actor to approve them. A single custodian cannot approve requests they created or grant themselves privileges. Designate a second authorized security actor before expecting normal dual-control grant management to work. Until then, deny changes that cannot satisfy independence; do not weaken checks.

Recovery from loss of all custodians follows independently approved company infrastructure recovery, verifies project ownership and identities, records the incident, revokes compromised sessions/grants, and rotates temporary secrets. It is not a normal Admin escalation route. No self-approval exception is exposed in the application.

Changes to a custodian's account activation, email, MFA/recovery configuration, Auth linkage or invitation state require privileged authorization. Otherwise an Admin could obtain security authority indirectly without editing a grant. Reconcile actual privileges after each recovery and test that old sessions remain unusable.

## Evidence required before completion

Company-approved custodian and independent approver; confirmed project references; MFA enrollment and challenge evidence; provisioning transaction/audit IDs; bootstrap reentry denial; both API and direct RLS tests; recovery procedure owner. Never include secrets, invitation URLs, MFA seeds or recovery codes in screenshots or reports.
