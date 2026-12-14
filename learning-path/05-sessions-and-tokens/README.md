# Stage 05 — Session, Cookie, JWT, and OAuth Security

**Status:** Planned — no lessons are implemented yet.

## 1. Stage Overview

This stage teaches how applications maintain authenticated state and delegate identity or authorization. It covers server-side sessions, cookies, JWTs, OAuth 2.0, OpenID Connect, and API keys. It matters because token lifecycle errors turn a valid login into long-lived access. After completing it, the learner can choose a state mechanism, validate tokens correctly, and separate OAuth from OIDC and JWT.

## 2. Prerequisites

- [Stage 01](../01-web-and-network-foundations/README.md) for HTTP headers and cookies.
- [Stage 04](../04-authentication/README.md) for establishing identity.
- Basic cryptography concepts: signing versus encryption, introduced here.

## 3. Learning Objectives

- Compare server-side sessions with signed tokens across storage, revocation, expiry, and browser implications.
- Explain session fixation, hijacking, rotation, idle and absolute timeouts, and concurrent sessions.
- Set `Secure`, `HttpOnly`, `SameSite`, Domain, Path, and cookie prefixes correctly.
- Validate JWT signature, algorithm allowlist, issuer, audience, expiration, not-before, and token type.
- Explain key management, rotation, JWKS trust, and `kid` validation.
- Implement access and refresh token lifecycles with rotation, reuse detection, and family revocation.
- Describe OAuth 2.0 authorization code with PKCE, exact redirect URI matching, `state`, `nonce`, and mix-up defence.
- Explain OIDC ID token validation and API key storage, hashing, rotation, and revocation.

## 4. Topics and Subtopics

**Sessions and cookies.** Session identifiers must be unpredictable, rotated at login, expired for idle and absolute lifetimes, and revoked on logout or privilege change. Cookie attributes reduce theft and cross-site sending; no attribute replaces server-side authorization.

**JWT security.** Encoding is not encryption. JWTs are signed, encrypted, or both. Algorithm allowlisting and key selection prevent confusion attacks. Issuer, audience, time claims, and token type are context; ignoring them allows token substitution. Key rotation and JWKS trust must be explicit. Access tokens and refresh tokens have different jobs, storage, and revocation needs.

**OAuth 2.0 and OIDC.** OAuth is an authorization framework with resource owner, client, authorization server, and resource server roles. Authorization code with PKCE is the default flow; implicit and resource-owner password grants are deprecated by RFC 9700. Redirect URIs need exact matching. `state` and `nonce` bind the flow to the browser session. OIDC adds an identity layer and a signed ID token.

**API keys.** Entropy, hashing at rest, scopes, rotation, revocation, usage limits, and exposure risks in URLs, logs, and repositories.

## 5. Practical Backend Context

Build two local flows: a server-side session with a disposable store, and a signed-token service with mocked authorization server and resource server. Use dummy tokens and keys. Diagram the redirects and token exchanges rather than connecting to a real provider.

## 6. Practical Labs and Implementation Plan

- **Lab 1 — Session flow:** fixation, rotation, timeout, revocation, and cookie attributes.
- **Lab 2 — JWT validation:** algorithm confusion, missing `iss`/`aud`, expired tokens, `kid` manipulation, and key rotation with a mocked JWKS.
- **Lab 3 — Token lifecycle:** refresh rotation, reuse detection, family revocation, and replay.
- **Lab 4 — OAuth/OIDC flow:** authorization code with PKCE, exact redirect matching, `state`/`nonce`, mix-up scenario, and ID token validation.
- **Design exercise:** choose a state mechanism for a multi-tenant API and document trade-offs.

## 7. Testing and Verification

Test cookie flags, session rotation and revocation, invalid signatures and algorithms, wrong issuer/audience, expired and not-yet-valid tokens, refresh reuse, redirect mismatches, and missing `state`/`nonce`. Verify that tokens never appear in logs or URLs. State what each test proves and what it does not.

## 8. Common Mistakes and Misconceptions

- Treating Base64URL encoding as encryption.
- Accepting `alg: none` or selecting the algorithm from the token.
- Using a UUID as a session secret.
- Keeping refresh tokens in browser storage without rotation.
- Using wildcard redirect URI patterns.
- Assuming OAuth proves who the user is.
- Sharing one API key across services.

## 9. References

- [RFC 6749](https://www.rfc-editor.org/rfc/rfc6749) — OAuth 2.0 roles and flows.
- [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700) — current OAuth security best practices.
- [OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html) — ID token and flow validation.
- [RFC 7519](https://www.rfc-editor.org/rfc/rfc7519) — JWT claims and trust decisions.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — session and token requirements.

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 05](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-05--session-cookie-jwt-and-oauth-security)
- [Progress](../../docs/progress/progress.md)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
