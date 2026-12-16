# References — Stage 05

Sources actually consulted for this lesson. The web-search skill CLI is unavailable and built-in web search returned HTTP 402, so pages were read directly with `webfetch`.

- [RFC 6749](https://www.rfc-editor.org/rfc/rfc6749) — OAuth 2.0 roles, authorization code flow, tokens and redirects.
- [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700) — current OAuth security best practice: PKCE, exact redirect matching, mix-up defence, token replay.
- [OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html) — ID token claims, `nonce`, flow validation.
- [RFC 7519](https://www.rfc-editor.org/rfc/rfc7519) — JWT claims and trust decisions.
- [MDN Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie) — cookie attributes and prefixes. Page last modified 1 Sep 2026.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — session and token verification requirements.
- [jose documentation](https://github.com/panva/jose) — the trusted JWT library used in the secure example (version pinned in `package-lock.json`).

## Local sources

- [Curriculum Stage 05](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-05--session-cookie-jwt-and-oauth-security)
- [Security lab rules](../../docs/overview/security-lab-rules.md)
- [Stage 04](../04-authentication/README.md)
