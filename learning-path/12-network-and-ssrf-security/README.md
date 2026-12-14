# Stage 12 — SSRF, Network, and Server-Side Integration Security

**Status:** Planned — no lessons are implemented yet.

## 1. Stage Overview

This stage teaches how to secure backend systems that make outbound requests or interact with internal and third-party services. SSRF is the central risk: a server is tricked into requesting a destination chosen by the caller. It matters because internal services and cloud metadata endpoints are often reachable from the server but not from the internet. After completing it, the learner can design explicit destination, redirect, and resource controls for outbound integrations.

## 2. Prerequisites

- [Stage 01](../01-web-and-network-foundations/README.md) — networking and HTTP foundations.
- [Stage 07](../07-input-validation-and-injection/README.md) — untrusted input handling.
- [Stage 09](../09-rest-api-security/README.md) — API integrations and resource limits.

## 3. Learning Objectives

- Explain SSRF root cause: an outbound destination is derived from untrusted input.
- Validate schemes, hosts, resolved addresses, and redirects rather than only the URL string.
- Explain DNS rebinding, private/loopback/link-local ranges, and cloud metadata endpoints.
- Apply egress restrictions, allowlisted destinations, and safe proxy configuration.
- Enforce timeouts, response size limits, and retry policies.
- Explain host header attacks and HTTP request smuggling as proxy/backend disagreement problems.
- Harden webhook consumption and third-party API integration.
- Verify controls with local mocks that never contact real internal or external targets.

## 4. Topics and Subtopics

**SSRF mechanics.** URL parsing differences, scheme validation, userinfo tricks, decimal/octal IP forms, redirects, DNS resolution and rebinding, and access to loopback, private, and link-local addresses. Checking only the URL string is insufficient because the address used for the connection is what matters.

**Integration security.** Third-party APIs, payment callbacks, internal services, cloud metadata protection, service-to-service authentication, egress filtering, destination allowlists, request and response size limits, safe redirects, timeouts, and retry policies.

**Protocol confusion.** Host header injection, request smuggling/desynchronization, XXE external resource loading, and unsafe remote fetching. These arise when components disagree about request boundaries or trust proxy-provided values. Deeper testing is in Stage 18.

## 5. Practical Backend Context

Build a local URL preview service that fetches metadata from an allowed destination. Mock the metadata endpoint and the internal service locally. Never point the lab at corporate networks, cloud metadata, or third-party systems.

## 6. Practical Labs and Implementation Plan

- **Lab 1 — Naive fetch:** accept a URL and fetch directly; demonstrate loopback access to a local mock.
- **Lab 2 — Validated fetch:** scheme allowlist, resolve and check addresses, block private ranges, handle redirects safely, and recheck after each redirect.
- **Lab 3 — Resource controls:** timeouts, response size limits, connection limits, and retry budgets.
- **Lab 4 — Host and parser confusion:** host header validation and a controlled proxy/backend disagreement example.
- **Design exercise:** document egress rules and what remains if the application is compromised.

## 7. Testing and Verification

Test loopback, private, link-local, and metadata addresses; redirect chains; DNS rebinding simulations; malformed URLs; oversized responses; and timeouts. Verify that the validated address is the one used for the connection. Explain that local tests do not prove real network isolation.

## 8. Common Mistakes and Misconceptions

- Blocking strings like `localhost` instead of checking resolved addresses.
- Following redirects without revalidation.
- Trusting an allowlisted hostname that resolves to a private IP.
- Allowing arbitrary schemes such as `file:` or `gopher:`.
- Omitting timeouts and size limits.
- Assuming a firewall makes destination validation unnecessary.

## 9. References

- [OWASP SSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html) — SSRF defenses.
- [WSTG v4.2 SSRF tests](https://wstg.owasp.org/v4.2/) — testing methodology.
- [Node.js Security Best Practices](https://nodejs.org/en/learn/getting-started/security-best-practices) — outbound and runtime risks.

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 12](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-12--ssrf-network-and-server-side-integration-security)
- [Progress](../../docs/progress/progress.md)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
