# Phase 2 — Application shell and workspace

Phase 2 must not begin until the product owner explicitly requests it.

## Objective
Turn the Phase 1 product foundation into a navigable application shell with verified responsive layouts and a clearly defined onboarding path.

## Planned deliverables
1. Next.js application setup and quality scripts.
2. Design tokens and reusable UI primitives.
3. Marketing landing page and responsive navigation.
4. Authentication screens and protected-route boundaries (provider integration to be selected).
5. Dashboard shell with empty states and sample/demo data clearly labelled.
6. AI Employees list and agent setup flow (draft configuration only until backend is connected).
7. Knowledge Base list and source-upload UI (no fake ingestion success).
8. Conversations inbox shell with status filters and handoff affordances.
9. Settings shell for store profile, languages, and team.
10. Environment variable documentation and local setup guide.

## Acceptance criteria
- Mobile-first layout works at 360px width and larger, with no horizontal overflow.
- Keyboard navigation and visible focus states.
- Loading, empty, error, and disabled states are designed.
- Demo content is clearly marked and cannot be mistaken for live customer data.
- No API keys or secrets in browser bundles or repository.
- Lint, typecheck, and build pass.
- Every implemented feature is described accurately; no nonfunctional control is presented as working.
