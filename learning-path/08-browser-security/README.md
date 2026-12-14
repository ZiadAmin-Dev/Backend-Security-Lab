# Stage 08 — Browser-Related Security and Cross-Origin Attacks

**Status:** Planned — no lessons are implemented yet.

## 1. Stage Overview

This stage teaches browser security controls and attacks that involve browser behavior, cookies, or cross-origin requests. It matters because a backend can be logically correct yet unsafe when rendered or called from a browser. The stage relates to XSS, CSRF, CORS, CSP, security headers, and redirects. After completing it, the learner can explain which decisions belong to the browser and which to the server.

## 2. Prerequisites

- [Stage 01](../01-web-and-network-foundations/README.md) — origins, cookies, and CORS basics.
- [Stage 04](../04-authentication/README.md) and [Stage 05](../05-sessions-and-tokens/README.md) — credentials and cookies.
- [Stage 06](../06-authorization/README.md) — server-side access control.

## 3. Learning Objectives

- Explain stored, reflected, and DOM-based XSS and apply context-aware output encoding.
- Implement CSRF tokens, SameSite cookies, and Origin/Referer validation appropriately.
- Explain why CORS is a browser read policy and not authentication or authorization.
- Configure a restrictive Content Security Policy and explain its limits.
- Apply security headers such as `X-Content-Type-Options`, `X-Frame-Options`, and HSTS where appropriate.
- Prevent open redirects and unsafe browser storage of secrets.
- Write tests that separate browser-enforced behavior from server-enforced behavior.

## 4. Topics and Subtopics

**XSS.** Untrusted data becomes executable script. Context determines the encoding: HTML body, attribute, JavaScript, URL, or CSS. Sanitization is needed for rich HTML.Framework-specific auto-escaping helps but does not cover every sink.

**CSRF.** Browsers attach credentials automatically. State-changing requests need an unguessable token bound to the session, or equivalent protections. SameSite cookies reduce risk but do not replace tokens. Origin and Referer checks are defence in depth.

**CORS and headers.** CORS tells a browser whether script code may read a cross-origin response. `Access-Control-Allow-Origin: *` is invalid with credentials; explicit origins need `Vary: Origin`. CSP limits what a page may load or execute. Security headers are defence in depth and do not replace server checks.

**Other topics.** Clickjacking, MIME sniffing, content-type handling, open redirects, and browser storage risks. Tokens in localStorage are exposed to XSS; cookies have their own trade-offs.

## 5. Practical Backend Context

Build a local page and API pair with a deliberately unsafe rendering sink and a safe renderer. Use a local mock of a cross-origin frontend. Keep all content synthetic and bind servers to `127.0.0.1`.

## 6. Practical Labs and Implementation Plan

- **Lab 1 — XSS:** reflected and stored cases with context-aware encoding and sanitization.
- **Lab 2 — CSRF:** state-changing endpoint with and without tokens, SameSite, and origin checks.
- **Lab 3 — CORS:** wildcard, credentialed, and allowlisted origins; show that non-browser clients ignore CORS.
- **Lab 4 — Headers and redirects:** CSP, framing, content type, and open redirect fixes.
- **Design exercise:** classify each control as browser-enforced, server-enforced, or both.

## 7. Testing and Verification

Test that untrusted content is encoded in each context, CSRF tokens are required and bound, CORS headers change with `Origin` and include `Vary`, denied browser reads do not imply denied server requests, and redirects stay on an allowlist. Document what browser behavior cannot be proven by HTTP-level tests.

## 8. Common Mistakes and Misconceptions

- Treating CORS as an API authorization mechanism.
- Relying on a generic input blacklist for XSS.
- Using wildcard CORS with credentials.
- Assuming SameSite alone stops CSRF.
- Placing long-lived tokens in browser storage without considering XSS.
- Treating security headers as a substitute for server-side checks.

## 9. References

- [MDN CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) — browser enforcement and credentialed requests.
- [OWASP XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html) — context-aware encoding.
- [OWASP CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) — token design.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — browser security requirements.

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 08](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-08--browser-related-security-and-cross-origin-attacks)
- [Progress](../../docs/progress/progress.md)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
