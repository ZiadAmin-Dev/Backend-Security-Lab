# References — Stage 00

Sources checked for this lesson. Versions and dates are recorded where the guidance changes over time.

## Security vocabulary and development process

- [NIST SP 800-218, Secure Software Development Framework (SSDF) 1.1](https://csrc.nist.gov/pubs/sp/800/218/final) — published February 2022; final 3 February 2022. Provides the secure-development vocabulary and the idea that security practices must be added to each SDLC model. Read on 13 December 2026.
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/) — concise implementation guidance used throughout later stages. Read on 13 December 2026.
- [OWASP Threat Modeling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html) — supports the idea of assets and trust boundaries developed further in Stage 03.
- [OWASP Top 10:2025](https://top10.owasp.org/2025/) — high-level risk awareness only, not a testing procedure or certification checklist.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — stable baseline recorded in the curriculum as of 13 December 2026; used for testable requirements in later stages.

## Runtime and tooling

- [Node.js Security Best Practices](https://nodejs.org/en/learn/getting-started/security-best-practices) — runtime and application-level threats, including denial of service, the permission model, and dependency risks. Read on 13 December 2026.
- [Node.js Permission Model](https://nodejs.org/api/permissions.html) — use for later runtime-isolation lessons; check current flag support before relying on it.
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) and [TSConfig reference](https://www.typescriptlang.org/tsconfig) — language and compiler configuration. Compiler checks are not runtime security controls.
- [Vitest documentation](https://vitest.dev/guide/) — test runner used for the stage examples.
- [PortSwigger Web Security Academy](https://portswigger.net/web-security) — supplemental practice inside its own lab environment only.

## Local sources

- [Curriculum Stage 00](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-00--security-orientation-and-lab-environment)
- [Security lab rules](../../docs/overview/security-lab-rules.md)
- [Learning method](../../docs/overview/learning-method.md)
- [Authoring toolkit](../../docs/overview/authoring-toolkit.md)

## Research note

The `web-search` skill CLI was not available in this environment (`websearch` and `uv` were not on PATH), and the built-in web search returned HTTP 402. References above were therefore read directly from official publisher pages. No search result snippets were used as evidence.
