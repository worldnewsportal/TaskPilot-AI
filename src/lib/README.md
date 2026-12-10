# Application modules

Reserved boundaries for future implementation:

- `auth/`: session and membership authorization.
- `tenancy/`: trusted store context and tenant access checks.
- `ai/`: provider adapters, orchestration, validation, and safe fallback.
- `knowledge/`: source ingestion and tenant-scoped retrieval.
- `conversations/`: thread lifecycle, messages, and human handoff.

Do not add provider SDK calls directly to React components or browser code.
