# Phase 2 setup and verification

## Selected services

- Supabase Auth provides password hashing, email confirmation, recovery emails, and refreshable sessions.
- Supabase PostgreSQL stores profiles, organizations, memberships, stores, AI employee configurations, knowledge source metadata, conversations, messages, usage records, subscription plans, and audit events.
- Row Level Security (RLS) is enabled for all application tables. Application requests use the authenticated user's Supabase session; no service-role key is used by browser or server application code.

## Required configuration

Create a Supabase project, then copy the Project URL and anon/public key from **Project Settings → API** into a local `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

These are placeholders, not credentials. Do not commit a real `.env.local` file. Never put a service-role key in a `NEXT_PUBLIC_*` variable.

In Supabase Authentication → URL Configuration:
- Set Site URL to your deployed application URL.
- Add `http://localhost:3000/auth/callback` for local development.
- Add the matching production callback URL for deployment.

Email confirmation is enabled in `supabase/config.toml`. Configure SMTP in Supabase before relying on production email delivery. The application cannot verify email delivery until a real project and SMTP configuration are supplied.

## Database setup

Install the Supabase CLI, authenticate, link this repository to your project, then apply migrations:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

Migrations are version-controlled in `supabase/migrations/`. Do not edit production schema manually. Use a new migration for every schema change.

## Local development

```bash
npm install
cp .env.example .env.local
# Fill in the Supabase values
npm run dev
```

## Tests and quality checks

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

The committed Vitest suite checks request-schema validation only. It does not prove that Supabase authentication, migrations, RLS, email delivery, or cross-organization isolation work against a live project. Those require a configured Supabase project and integration tests using separate test users and organizations.

## Current behavior and limitations

- Signup/login/logout and password recovery use Supabase Auth. Email confirmation behavior depends on the Supabase project settings and SMTP configuration.
- Organization creation is transactional through a database function; the creator becomes OWNER.
- Organization selection is persisted in an HTTP-only cookie and revalidated against the user's membership before use.
- OWNER and ADMIN can create/manage stores and AI employee configurations. MEMBER can view operational records but cannot create or change them.
- AI employee records are configuration only. No model execution or customer-facing chat is implemented.
- Conversation and knowledge tables are foundations; their operational UI and APIs are not implemented.
- Subscription plans are seeded as metadata only. Billing, payments, and subscription assignment are not implemented.
- Organization member management API accepts an existing user UUID. Email invitations and role editing UI are not implemented.
- Password reset and email verification require the configured Supabase callback URL and functioning email delivery.
- Rate limiting currently covers organization creation. Add production-grade rate limits and abuse monitoring to all public endpoints before launch.

## Production launch checklist

1. Configure SMTP and verify signup, confirmation, login, recovery, and logout end-to-end.
2. Apply migrations to a non-production Supabase project first.
3. Run cross-tenant RLS integration tests using at least two independent organizations.
4. Add automated security tests for role escalation, object ownership, and unauthorized identifiers.
5. Add monitoring, backup/restore drills, retention policy, and incident response ownership.
6. Add a lockfile from a verified install and run build/typecheck/lint in CI.
7. Change the GitHub repository to Private if the source is not intended to be public.
