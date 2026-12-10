# Data model proposal

This is a proposed PostgreSQL model for implementation. It is not yet applied to a live database.

## Core entities
- `users`: authenticated people.
- `stores`: tenant/workspace boundary.
- `store_memberships`: user-to-store membership and role.
- `agents`: AI employee configuration per store.
- `knowledge_sources`: source metadata and ingestion state.
- `knowledge_chunks`: searchable text segments with source references.
- `conversations`: customer support threads.
- `messages`: customer, assistant, and staff messages.
- `conversation_assignments`: human ownership and handoff history.
- `usage_events`: model and product usage accounting.
- `audit_logs`: security-relevant administrative actions.

## Relationship overview
- One store has many memberships, agents, knowledge sources, and conversations.
- One agent belongs to exactly one store.
- One knowledge source belongs to exactly one store; chunks inherit that tenant boundary.
- One conversation belongs to one store and may reference one agent.
- Messages belong to one conversation and carry the same store scope for defense in depth.
- Membership roles are checked server-side before tenant operations.

## SQL baseline

```sql
create extension if not exists pgcrypto;

create table users (
  id uuid primary key default gen_random_uuid(),
  auth_subject text not null unique,
  email text not null,
  display_name text,
  created_at timestamptz not null default now()
);

create table stores (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  default_language text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table store_memberships (
  store_id uuid not null references stores(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'agent', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (store_id, user_id)
);

create table agents (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  name text not null,
  agent_type text not null default 'store_support',
  status text not null default 'draft' check (status in ('draft', 'active', 'paused')),
  system_instructions text not null default '',
  supported_languages text[] not null default array['en'],
  escalation_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (store_id, id)
);

create table knowledge_sources (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  source_type text not null check (source_type in ('faq', 'policy', 'product', 'document', 'url')),
  title text not null,
  status text not null default 'pending' check (status in ('pending', 'processing', 'ready', 'failed', 'archived')),
  storage_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (store_id, id)
);

create table knowledge_chunks (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  source_id uuid not null,
  content text not null,
  chunk_index integer not null,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  foreign key (store_id, source_id) references knowledge_sources(store_id, id) on delete cascade,
  unique (source_id, chunk_index)
);

create table conversations (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  agent_id uuid,
  external_customer_ref text,
  customer_language text,
  status text not null default 'open' check (status in ('open', 'waiting', 'escalated', 'resolved', 'closed')),
  subject text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (store_id, agent_id) references agents(store_id, id)
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  conversation_id uuid not null,
  sender_type text not null check (sender_type in ('customer', 'assistant', 'staff', 'system')),
  body text not null,
  evidence jsonb not null default '[]',
  provider_key text,
  model_key text,
  input_tokens integer,
  output_tokens integer,
  created_at timestamptz not null default now(),
  foreign key (store_id, conversation_id) references conversations(store_id, id) on delete cascade
);

create table conversation_assignments (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  conversation_id uuid not null,
  user_id uuid not null,
  assigned_by uuid,
  note text,
  created_at timestamptz not null default now(),
  foreign key (store_id, conversation_id) references conversations(store_id, id) on delete cascade,
  foreign key (store_id, user_id) references store_memberships(store_id, user_id)
);

create table usage_events (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  event_type text not null,
  quantity numeric(18, 6) not null default 1,
  unit text not null,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  store_id uuid references stores(id) on delete set null,
  actor_user_id uuid references users(id) on delete set null,
  action text not null,
  resource_type text not null,
  resource_id text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index knowledge_chunks_store_idx on knowledge_chunks(store_id);
create index conversations_store_status_updated_idx on conversations(store_id, status, updated_at desc);
create index messages_conversation_created_idx on messages(conversation_id, created_at);
create index usage_events_store_created_idx on usage_events(store_id, created_at desc);
create index audit_logs_store_created_idx on audit_logs(store_id, created_at desc);
```

## Important implementation notes
- Add PostgreSQL row-level security (RLS) after defining a trusted tenant context mechanism. Do not assume a client-provided `store_id` is trusted.
- Ensure the application role cannot bypass RLS; keep migration/admin credentials separate.
- Consider composite foreign keys for every tenant-owned relationship, as shown above.
- Add indexes based on measured query plans.
- Define retention, deletion, export, and backup policies before onboarding real customers.
- Validate the schema with migrations and integration tests before production use.
