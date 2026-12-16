# References — Stage 12

Sources actually consulted for this lesson. The `web-search` skill CLI is not on PATH in this environment (`websearch` was not recognized) and the native web search tool returned HTTP 402, so authoritative pages were read directly with `webfetch`. Earlier stages recorded a similar constraint.

- [OWASP Server-Side Request Forgery Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html) — Case 1 allowlist vs Case 2 blocklist, scheme and hostname validation, parser disagreement (`example.com\@evil.com`), DNS pinning and rebinding, A/AAAA checks, redirects disabled, IMDSv2, minimum deny-list ranges, IPv4-mapped and NAT64 normalisation. Current page.
- [OWASP WSTG v4.2 — Testing for Server-Side Request Forgery (WSTG-INPV-19)](https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/07-Input_Validation_Testing/19-Testing_for_Server-Side_Request_Forgery/) — loopback/file payloads, decimal `2130706433`, octal `017700000001`, `127.1`, `@` userinfo and `#` fragment bypasses, blind SSRF and PDF generators. Stable v4.2.
- [OWASP Webhook Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Webhook_Security_Cheat_Sheet.html) — HMAC-SHA256, `crypto.timingSafeEqual`, timestamp tolerance and event-ID deduplication, `POST` only, generic `401`/`400`, publisher-side SSRF checks on callback URLs, https-only, redirect handling and isolated delivery workers. Current page.
- [OWASP HTTP Request Smuggling Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Request_Smuggling_Prevention_Cheat_Sheet.html) — CL.TE/TE.CL/TE.TE, HTTP/2 downgrade field validation, reject ambiguous framing, read every body, close on errors, enforce authorization in the application. Current page.
- [OWASP XML External Entity Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html) — disable external entity and DTD resolution at the parser.
- [OWASP Server-Side Document and Media Rendering Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Document_and_Media_Rendering_Cheat_Sheet.html) — block `file:`, network isolation, timeouts and resource limits for renderers.
- [Node.js `net` documentation](https://nodejs.org/api/net.html#class-netblocklist) — `net.BlockList` CIDR rules and `PRIVATE_RANGES` (added in Node 26.8.0; not assumed here). The lab classifies addresses directly so the ranges are visible.
- [AWS: IMDSv2 and SSRF](https://aws.amazon.com/blogs/security/defense-in-depth-open-firewalls-reverse-proxies-ssrf-vulnerabilities-ec2-instance-metadata-service/) — metadata credential theft and why IMDSv2 is defence in depth, not a cure.
- [IANA IPv4 special-purpose registry](https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml) — authoritative non-global ranges.
- [CWE-918](https://cwe.mitre.org/data/definitions/918.html), [CWE-444](https://cwe.mitre.org/data/definitions/444.html) — SSRF and inconsistent HTTP request interpretation.

## Tooling note

The stage pins the same dev toolchain as Stages 06–11: TypeScript, Vitest and Node types only (ADR-0005). The worked solution has no runtime dependency and reuses the stage's Vitest binary. `npm install` reports advisories in the dev-only Vitest 3.2.7 toolchain whose fix is a major upgrade; that is a repository-wide toolchain decision and was not applied. The advisories affect the test runner, not the lab examples.

## Local sources

- [Curriculum Stage 12](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-12--ssrf-network-and-server-side-integration-security)
- [Security lab rules](../../docs/overview/security-lab-rules.md)
- [Stage 11 — File security](../11-file-security/README.md) for the same vulnerable/secure pattern
