# References — Stage 08

Sources actually consulted for this lesson. The `web-search` skill CLI is not on PATH in this environment (`websearch` was not recognized), so pages were read directly with `webfetch`. Earlier stages recorded the same constraint.

- [OWASP XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html) — XSS defence philosophy, context-specific encoding for HTML, attributes, JavaScript, CSS and URLs, dangerous contexts, HTML sanitization, safe sinks, CSP limitations. Current page.
- [OWASP DOM-based XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html) — stored/reflected versus DOM-based, safe sinks such as `textContent`, dangerous methods and the note that `JSON.stringify()` is not output encoding. Current page.
- [OWASP CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) — synchronizer tokens, signed double-submit cookies, constant-time HMAC comparison, Fetch Metadata `Sec-Fetch-Site`, origin verification, SameSite limits and client-side CSRF. Current page.
- [MDN CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) — simple and preflighted requests, credentialed requests, why `*` is invalid with credentials, explicit origins, `Vary: Origin`. Page last modified 28 Oct 2026.
- [MDN Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) — strict nonce/hash policies, `object-src 'none'`, `base-uri 'none'`, `frame-ancestors`, `unsafe-inline`/`unsafe-eval`, report-only mode, Trusted Types. Page last modified 12 Dec 2026.
- [OWASP Clickjacking Defense Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html) — `frame-ancestors`, X-Frame-Options, SameSite limits, why frame-busting scripts are unreliable and DoubleClickjacking. Current page.
- [OWASP Unvalidated Redirects and Forwards Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html) — key mapping, parsed URL component validation, userinfo and misleading hostnames. Current page.
- [OWASP HTTP Headers Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html) and [MDN Strict-Transport-Security](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security) — nosniff, framing and HSTS guidance. Current pages.
- [MDN Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie) — cookie attributes and prefixes, used in Stage 05 and reused here.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — verification requirements. No specific requirement identifier is quoted because the 5.0.0 numbering was not re-verified for this lesson.
- [CWE-79](https://cwe.mitre.org/data/definitions/79.html), [CWE-352](https://cwe.mitre.org/data/definitions/352.html), [CWE-601](https://cwe.mitre.org/data/definitions/601.html) — weakness definitions behind the examples.

## Tooling note

The stage pins the same dev toolchain as Stages 06–07: TypeScript, Vitest and Node types only (ADR-0005). The worked solution has no runtime dependency and reuses the stage's Vitest binary, as the Stage 06 solution does. `npm audit` reports dev-only advisories in Vitest 3.2.7 whose fix is a major upgrade; that is a repository-wide toolchain decision and was not applied. The advisories affect the test runner, not the lab examples.

## Local sources

- [Curriculum Stage 08](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-08--browser-related-security-and-cross-origin-attacks)
- [Security lab rules](../../docs/overview/security-lab-rules.md)
- [Stage 01](../01-web-and-network-foundations/README.md) for origins and CORS basics
