# References — Stage 09

Sources actually consulted for this lesson. The `web-search` skill CLI is not on PATH in this environment (`websearch` was not recognized), so pages were read directly with `webfetch`. Earlier stages recorded the same constraint.

- [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html) — HTTPS, access control, API keys, method allowlists, out-of-order execution, input and content-type validation, management endpoints, generic errors, headers, sensitive data in URLs, status codes. Current page.
- [OWASP API Security Top 10:2023](https://owasp.org/API-Security/editions/2023/en/0x11-t10/) — the API risk map used for this stage.
- [OWASP API4:2023 Unrestricted Resource Consumption](https://owasp.org/API-Security/editions/2023/en/0xa4-unrestricted-resource-consumption/) — timeouts, payload and page limits, rate limiting, operation limits and spending caps. Current page.
- [OWASP API9:2023 Improper Inventory Management](https://owasp.org/API-Security/editions/2023/en/0xa9-improper-inventory-management/) — host/version/environment inventory, data flows, retirement and documentation blind spots. Current page.
- [OWASP GraphQL Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/GraphQL_Cheat_Sheet.html) — depth and amount limits, cost analysis, batching attacks, introspection and resolver authorization. Current page.
- [OWASP WebSocket Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html) — WSS, Origin allowlists, CSWSH, message-level authorization, size limits, session lifetime, logging. Current page.
- [OWASP gRPC Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/gRPC_Security_Cheat_Sheet.html) — TLS/mTLS, metadata credentials, method authorization, protobuf validation, message limits, reflection. Current page.
- [OWASP Webhook Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Webhook_Security_Cheat_Sheet.html) — HMAC verification on raw bodies, constant-time comparison, timestamp tolerance, event-id deduplication, POST-only, SSRF-safe callback URLs. Current page.
- [Standard Webhooks specification](https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md) — signature scheme and delivery headers.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — verification requirements. No specific requirement identifier is quoted because the 5.0.0 numbering was not re-verified for this lesson.
- [CWE-400](https://cwe.mitre.org/data/definitions/400.html), [CWE-770](https://cwe.mitre.org/data/definitions/770.html), [CWE-1385](https://cwe.mitre.org/data/definitions/1385.html) — resource consumption and origin-validation weakness definitions.

## Tooling note

The stage pins the same dev toolchain as Stages 06–08: TypeScript, Vitest and Node types only (ADR-0005). The worked solution has no runtime dependency and reuses the stage's Vitest binary. `npm audit` reports dev-only advisories in Vitest 3.2.7 whose fix is a major upgrade; that is a repository-wide toolchain decision and was not applied. The advisories affect the test runner, not the lab examples.

## Local sources

- [Curriculum Stage 09](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-09--rest-api-security)
- [Security lab rules](../../docs/overview/security-lab-rules.md)
- [Stage 06](../06-authorization/README.md) for the authorization models used here
