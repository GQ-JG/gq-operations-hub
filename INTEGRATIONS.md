# Integrations and limits

No external integration is active. Nothing was imported, sent, synchronized or retired.

| Provider | Intended purpose | Gate before implementation |
| --- | --- | --- |
| Supabase | PostgreSQL and invited employee authentication | Company project, credentials, server runtime, RLS, recovery tests |
| GitHub | Independent company-owned source review and CI | Company repository/access; current remote is Sites Git |
| Hospitable | Properties, reservations, communications, operational events | Verify actual account API access, endpoints, scopes, webhook signatures, quotas |
| PriceLabs | Pricing and occupancy analysis | Verify account entitlement, supported API and data ownership |
| Google Voice | Calls/messages investigation | No API feasibility established; do not promise replacement |
| Monday.com / Zite | Historical import and phased workflow migration | Export scope, mappings, source IDs, reconciliation and acceptance |
| OpenAI API | Optional approved-document assistant | Retrieval permissions before search and before output; explicit action authorization |

Use independent provider adapters with rate limiting, exponential retry, dead-letter queues, credential rotation and idempotency. Preserve raw provider IDs in a mapping table, validate webhooks, and replay only with deduplication. External failures must not block local attendance or authorized documentation reads. Track sync freshness visibly when integrations are added.

Keep API keys, service-role credentials and tokens server-side. A Supabase publishable key is not a secret, but never ship service-role credentials. Prefer a server application layer for routine mutations. AI must use the same authorization boundary and cannot invent company procedures or mutate records without an explicit authorized action. Standard UI remains fully functional when AI is disabled.

This document proposes integration boundaries. It does not claim API capabilities that have not been verified against the user's account.
