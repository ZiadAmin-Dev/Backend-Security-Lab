# References — Stage 06

Sources actually consulted for this lesson. The `web-search` skill CLI is not on PATH in this environment (`websearch` was not recognized), so pages were read directly with `webfetch`. Stage 05 recorded the same constraint.

- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) — definition of authorization, least privilege, deny by default, per-request checks, correct check location, safe failure, ABAC/ReBAC versus RBAC, IDOR prevention, authorization tests. Current page.
- [OWASP API Security Top 10:2023](https://owasp.org/API-Security/editions/2023/en/0x11-t10/) — the risk map used for this stage.
- [API1:2023 Broken Object Level Authorization](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/) — object ids as an attack surface; why comparing a session user id with the id parameter is not a complete solution; prefer random ids but still check access; write authorization tests.
- [API3:2023 Broken Object Property Level Authorization](https://owasp.org/API-Security/editions/2023/en/0xa3-broken-object-property-level-authorization/) — combines excessive data exposure and mass assignment; cherry-pick properties; schema-based response validation.
- [API5:2023 Broken Function Level Authorization](https://owasp.org/API-Security/editions/2023/en/0xa5-broken-function-level-authorization/) — admin versus regular functions, HTTP method changes, deny by default, consistent authorization module.
- [OWASP Mass Assignment Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html) — allowlists over blocklists, DTOs, and the note that field restrictions do not replace object authorization.
- [OWASP Multi Tenant Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html) — tenant boundaries and isolation context.
- [NIST SP 800-162 (ABAC)](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-162.pdf) — ABAC definition: subject, object and environment attributes with policies.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — verification requirements. No specific requirement identifier is quoted here because the 5.0.0 numbering was not re-verified for this lesson.
- [CWE-639](https://cwe.mitre.org/data/definitions/639.html), [CWE-915](https://cwe.mitre.org/data/definitions/915.html), [CWE-367](https://cwe.mitre.org/data/definitions/367.html) — authorization bypass through a user-controlled key, improperly controlled attribute modification, and TOCTOU.

## Tooling note

The stage pins the same dev toolchain shape as Stage 05 (ADR-0005): TypeScript, Vitest and Node types only; no runtime dependency was added. `npm audit` reports advisories in Vitest 3.2.7 and its dev-only transitive packages (`@vitest/mocker`, `tinypool`) whose fix is a major upgrade to Vitest 5. That upgrade is a repository-wide toolchain decision and was **not** applied here; the advisories affect the local test runner, not the lab examples. This is recorded honestly rather than hidden.

## Local sources

- [Curriculum Stage 06](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-06--authorization-and-access-control)
- [Security lab rules](../../docs/overview/security-lab-rules.md)
- [Stage 04](../04-authentication/README.md), [Stage 05](../05-sessions-and-tokens/README.md)
