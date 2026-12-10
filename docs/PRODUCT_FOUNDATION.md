# Product foundation

## Product
TaskPilot AI is a SaaS workspace for creating and operating AI employees. The first product is **TaskPilot Store Agent**, an AI support representative for e-commerce stores.

## Target customer
Small and growing online stores that receive repetitive questions about products, shipping, returns, payments, and order policies, but need a safe path to human support.

## Core job to be done
Help a store answer common customer questions consistently using its own approved information, while making uncertainty visible and escalating cases that should not be automated.

## Primary user roles
- **Platform owner:** operates the SaaS platform and platform-level configuration.
- **Store owner/admin:** configures a store, invites teammates, manages knowledge, and reviews performance.
- **Support agent:** reviews conversations and handles escalations.
- **Customer:** interacts with the store's AI support agent; no TaskPilot account is required.

## Product principles
1. **Grounded answers:** answer from approved store knowledge, not invented store policy.
2. **Honest uncertainty:** say when information is missing or conflicting.
3. **Human control:** escalation is a first-class workflow, not an error state.
4. **Tenant isolation:** one store must never access another store's data.
5. **Operational clarity:** show sources, status, and handoff reason to support staff.
6. **Progressive automation:** start with safe FAQ/product questions; expand only after evaluation.

## MVP scope
- Store workspace and membership model.
- Knowledge sources: manually entered FAQs, policies, and product records.
- Search/retrieval over approved knowledge.
- Multilingual response generation with configurable supported languages.
- Conversation inbox with open, escalated, and resolved states.
- Human handoff notes and assignment.
- Basic usage and quality analytics.
- AI provider abstraction, usage tracking, and failure handling.

## Explicitly out of scope for the first MVP
- Autonomous refunds, cancellations, purchases, or payment actions.
- Unreviewed changes to store policies or product data.
- Guaranteed compatibility with every commerce platform.
- Voice calling, social media publishing, or a marketplace of third-party agents.
- Billing automation until usage metering and entitlements are tested.

## Success measures
- Resolution rate without unsafe or unsupported answers.
- Escalation rate and time to human response.
- Knowledge retrieval coverage.
- Customer satisfaction collected by the store.
- Cost per resolved conversation.
- First-response latency and service availability.

These are measurement definitions, not claimed results. Baselines must be established with pilot stores.
