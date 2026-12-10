# TaskPilot AI

TaskPilot AI is a multi-tenant SaaS platform for deploying AI employees that help e-commerce teams handle customer support.

## Phase 1 — Product foundation

This phase establishes the product definition, technical architecture, data model, security boundaries, and a responsive first-look landing experience. It does **not** claim that authentication, AI conversations, billing, integrations, or production persistence are implemented.

### Product v1: TaskPilot Store Agent

An AI customer-support employee for online stores. It is designed to answer questions using approved store knowledge, support multiple languages, disclose uncertainty, and hand off cases that require a human.

### Planned capabilities

- Store-specific knowledge from products, policies, FAQs, and approved documents.
- Multilingual customer conversations.
- Evidence-aware answers with explicit uncertainty handling.
- Human handoff for sensitive, unsupported, or low-confidence requests.
- Conversation history and operational analytics.
- Tenant isolation between stores and their users.

### Technology direction

- Next.js App Router, React, and TypeScript.
- Tailwind CSS for responsive UI.
- PostgreSQL as the primary relational database.
- A modular backend and provider-agnostic AI integration layer.
- Authentication and authorization designed around tenant membership.

See [Product foundation](docs/PRODUCT_FOUNDATION.md), [Architecture](docs/ARCHITECTURE.md), [Data model](docs/DATABASE_SCHEMA.md), [Security](docs/SECURITY.md), and [Phase 2 plan](docs/PHASE_2_PLAN.md).

## Current status

Phase 1 foundation only. The landing page is a visual product concept. Do not enter real customer data or secrets. Production functionality will be implemented and verified in later phases.


## Phase 2 — Authentication and backend foundation

The repository now includes an integration foundation for Supabase Auth and PostgreSQL:

- Supabase SSR browser/server clients and session-refresh middleware.
- Signup, login, logout, email-confirmation callback, and password recovery flows.
- Organization creation, OWNER/ADMIN/MEMBER membership model, and active organization switching.
- PostgreSQL migrations for tenant-owned resources, constraints, RLS policies, and audit events.
- Store and AI employee CRUD API foundations.
- Database-backed dashboard counts and workspace screens.
- Zod request validation and a small Vitest validation suite.

### Setup required

Phase 2 cannot be considered live until a Supabase project is configured and migrations are applied. Follow [Phase 2 setup](docs/PHASE_2_SETUP.md). The repository contains no project URL, API key, SMTP credentials, or database password.

### Honest implementation status

The AI employee records are configuration only; there is no AI execution engine. Knowledge ingestion, conversation operations, billing, organization settings UI, member invitation UI, and full edit forms remain future work. Automated validation tests have been added but have not been executed in this environment. Live authentication, email delivery, database migration execution, and cross-tenant RLS integration tests are not yet verified.
