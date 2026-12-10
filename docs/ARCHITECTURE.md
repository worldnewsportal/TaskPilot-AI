# System architecture

## Architectural style
A modular monolith is the recommended starting point. It keeps deployment and local development manageable while preserving clear boundaries that can later be extracted into services if scale requires it.

## Proposed stack
- Web: Next.js App Router, React, TypeScript.
- UI: Tailwind CSS and accessible, reusable components.
- Data: PostgreSQL.
- Data access: typed repository layer / ORM selected during implementation.
- Authentication: established authentication provider or library; never custom password cryptography.
- AI: provider adapter interface with timeouts, retries, structured outputs, and usage accounting.
- Retrieval: PostgreSQL full-text search initially; add vector retrieval only after evaluating real knowledge data.
- Files: private object storage with signed, short-lived access URLs.
- Observability: structured logs, error tracking, metrics, and audit events.

## Logical modules
1. **Identity & access** — users, sessions, memberships, roles.
2. **Tenancy** — stores/workspaces and tenant-scoped authorization.
3. **AI employees** — agent configuration, language, tone, escalation rules.
4. **Knowledge** — sources, documents, product data, ingestion status, chunks.
5. **Conversations** — threads, messages, assignments, status, handoff events.
6. **AI orchestration** — retrieval, prompt assembly, provider calls, output validation.
7. **Analytics** — aggregated usage, response quality, resolution and escalation metrics.
8. **Integrations** — future commerce and helpdesk adapters.
9. **Platform operations** — rate limits, audit logs, feature flags, usage limits.

## Request lifecycle
1. Identify the public agent/store from a public, non-secret identifier.
2. Apply abuse controls and resolve the store's active agent configuration.
3. Create or load a conversation scoped to that store.
4. Retrieve only knowledge belonging to that store and permitted for the agent.
5. Build a bounded prompt containing policy, retrieved evidence, and conversation context.
6. Call the selected AI provider through the adapter.
7. Validate the response and its evidence references.
8. If evidence is absent, contradictory, unsafe, or confidence is inadequate, return a safe fallback and create/offer a human handoff.
9. Persist the message, usage metadata, and relevant audit event.
10. Return the response without exposing internal prompts, credentials, or other tenants' data.

## Provider abstraction
Define an internal interface such as `generateReply(input): Promise<ProviderReply>`. Provider-specific SDK types must not leak into domain modules. Normalize provider errors, token usage, latency, and structured output. Keep model names and provider selection in server-side configuration.

## Deployment boundaries
- Browser: presentation only; never hold provider secrets.
- Next.js server: authenticated application operations and public chat endpoints.
- PostgreSQL: tenant-scoped relational records.
- Object storage: private knowledge uploads.
- AI provider: outbound requests from server-side orchestration only.

## Design constraints
- Every tenant-owned record has a `store_id` (or a relation that resolves to one).
- Authorization is enforced on the server for every read and write.
- Use database constraints and transactions for invariants.
- Avoid premature microservices. Extract workers for ingestion/analytics only when asynchronous workloads justify them.
- External provider calls need timeouts, bounded retries, idempotency where possible, and graceful degradation.
