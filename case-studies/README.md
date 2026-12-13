# Case Studies

Case studies combine concepts from several stages. Attempt them after the related individual lessons, but earlier case studies can be revisited as knowledge grows. All seven are currently **Planned**.

The descriptions come from [Section 16 of the curriculum](../docs/roadmap/Backend-Security-Lab-Curriculum.md#16-case-studies). Use the [case-study template](../docs/templates/case-study-template.md) when implementing one.

| Case study | Purpose | Security focus | Status |
|---|---|---|---|
| [01 Authentication service](01-authentication-service/README.md) | Practice identity and authentication security | Credential storage, recovery, brute-force protection, session/token security, enumeration, logging | Planned |
| [02 Multi-tenant SaaS API](02-multi-tenant-api/README.md) | Practice authorization and tenant isolation | BOLA, BFLA, BOPLA, RBAC/ABAC, tenant isolation, cache separation, least privilege | Planned |
| [03 Secure file service](03-secure-file-service/README.md) | Practice safe file acceptance and delivery | Type validation, magic bytes, size limits, path traversal, random names, storage isolation, download authorization | Planned |
| [04 URL preview service](04-url-preview-service/README.md) | Practice outbound request and SSRF defenses | Scheme validation, DNS resolution, private IP restrictions, redirects, size limits, timeouts, egress controls | Planned |
| [05 Payment API](05-payment-api/README.md) | Practice payment workflow integrity and callbacks | Webhook signature verification, replay protection, idempotency, amount integrity, state transitions, audit logging | Planned |
| [06 Booking system](06-booking-system/README.md) | Practice concurrency and business logic security | Race conditions, TOCTOU, atomic reservations, idempotency, workflow validation, abuse limits | Planned |
| [07 Admin management API](07-admin-management-api/README.md) | Practice privileged operations and authorization boundaries | Vertical privilege escalation, BFLA, separation of duties, MFA for sensitive actions, audit logging, recovery | Planned |

## Rules

- Use fake data and dummy credentials only.
- Bind local services to `127.0.0.1`.
- Mock third-party services; do not connect to real payment providers or external systems.
- Record assets, trust boundaries, threat model, security requirements, tests, findings, and limitations.
- Keep full exercise answers in [`solutions/`](../solutions/README.md).
