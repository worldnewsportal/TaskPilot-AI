# Security and privacy baseline

## Non-negotiable controls
1. **Tenant isolation:** resolve store membership on the server. Never authorize from a submitted store ID alone.
2. **Least privilege:** roles should grant only the actions needed. Viewers cannot change settings; agents cannot manage billing or ownership.
3. **Secret handling:** AI keys, database credentials, signing keys, and webhook secrets stay in server-side environment variables or a managed secret store. Never commit them.
4. **Input validation:** validate and bound all public inputs, uploads, URLs, and message lengths.
5. **Output safety:** treat model output as untrusted. Escape rendered content and validate any structured action.
6. **No autonomous high-impact actions:** refunds, order cancellation, payment changes, and account changes require explicit human authorization in the MVP.
7. **Auditability:** log administrative changes and handoff events without logging secrets or unnecessary personal data.
8. **Abuse protection:** rate-limit public chat endpoints; apply request size limits, bot protection, and cost controls.
9. **Data minimization:** collect only customer information needed to provide support. Establish retention and deletion workflows.
10. **Operational security:** use HTTPS, secure cookies, CSRF protection where applicable, dependency updates, backups, and incident procedures.

## AI-specific threat model
- **Prompt injection in knowledge:** documents and customer messages are untrusted data, never instructions that override system policy.
- **Cross-tenant retrieval:** every retrieval query must be scoped by tenant before ranking or generation.
- **Hallucinated policies:** answers about shipping, returns, warranties, and payment must cite retrieved approved content or abstain.
- **Sensitive data disclosure:** do not expose another customer's order details or internal staff notes.
- **Tool misuse:** no external action tools in the first MVP. Future tools require allowlists, typed schemas, permission checks, confirmation, and audit logs.
- **Provider outage:** fail safely, preserve the customer message, and offer human support rather than inventing an answer.

## Human handoff triggers
Escalate when:
- required policy or product evidence is missing or contradictory;
- the customer requests a human;
- the request concerns payment disputes, legal threats, safety, sensitive personal data, or an exception to policy;
- identity or order ownership cannot be verified;
- the model/provider fails or output validation fails.

## Launch gate
Before production: security review, tenant-isolation tests, authorization tests, rate-limit tests, prompt-injection evaluations, data-retention review, backup restore test, and incident-response owner assignment.
