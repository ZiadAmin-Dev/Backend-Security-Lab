# Stage 05 — Session, Cookie, JWT, and OAuth Security

**Status:** Published — tests run; learner completion not recorded.
**Goal:** Understand common ways applications maintain authenticated state and delegate identity or authorization.
**Prerequisites:** [Stage 01](../01-web-and-network-foundations/README.md), [Stage 04](../04-authentication/README.md).
**Estimated time:** 120–150 minutes.

## 1. Stage Overview

This stage teaches how applications keep authenticated state and delegate access. It matters because a token lifecycle mistake turns a valid login into long-lived access. It relates to browsers, APIs, authorization servers and service credentials. The learner can choose a state mechanism, validate tokens correctly, and separate OAuth, OIDC and JWT.

## 2. Prerequisites

Stage 01 for HTTP headers and CORS; Stage 04 for identity and credential storage. Signing versus encryption is introduced here.

## 3. Learning Objectives

- Compare server-side sessions with signed tokens across storage, revocation, expiry and browser implications.
- Explain session fixation, hijacking, rotation, idle and absolute timeouts, concurrent sessions and logout.
- Set cookie attributes and prefixes correctly without treating them as authorization.
- Validate JWT signature, algorithm, `iss`, `aud`, `exp`, `nbf`, `typ`, `kid` and key rotation.
- Implement refresh rotation, reuse detection and family revocation.
- Describe OAuth authorization code with PKCE, exact redirect matching, `state`, `nonce` and mix-up defence.
- Explain OIDC ID token validation and API key hashing, scopes, rotation and limits.

## 4. Topics and Subtopics

**Sessions and cookies:** identifiers as bearer credentials, fixation, rotation, two expiry clocks, revocation and tombstones; cookie `Secure`, `HttpOnly`, `SameSite`, Domain, Path, prefixes and size. Each attribute changes browser behaviour, not server authority.

**JWT:** structure, Base64url encoding versus encryption, algorithm allowlisting, signature verification, issuer/audience/time/type claims, `kid` selection, key rotation and token substitution.

**OAuth and OIDC:** roles, authorization code, PKCE, redirect URI validation, `state`, `nonce`, mix-up, scopes and consent. OIDC adds an ID token whose `nonce` and `sub` must be checked. OAuth does not prove identity by itself.

**API keys:** entropy, hashing at rest, scopes, rotation, revocation, usage limits and exposure in URLs, logs and repositories.

## 5. Practical Backend Context

Seven focused modules in `examples/secure/src/`, one insecure comparison set in `examples/vulnerable/src/`. Everything is in memory with fake issuers, dummy tokens and a mock key ring. No real provider is contacted. `jose` handles the cryptography on the secure side; the vulnerable side deliberately hand-rolls.

## 6. Practical Labs and Implementation Plan

- Lab 1 — sessions: fixation, rotation, idle/absolute expiry, revocation (`sessions.ts`).
- Lab 2 — cookies: attributes and prefix rules (`cookies.ts`).
- Lab 3 — JWT: algorithm confusion, unknown `kid`, claims and rotation (`jwt.ts`).
- Lab 4 — refresh: rotation, replay and family revocation (`refresh.ts`).
- Lab 5 — OAuth/OIDC: PKCE, exact redirects, `state`, `nonce`, mix-up (`oauth.ts`, `oidc.ts`).
- Lab 6 — API keys: scopes, limits, rotation and revocation (`apiKeys.ts`).
- Design exercise: choose a state mechanism for a multi-tenant API and document trade-offs.

## 7. Testing and Verification

Run `npm test` and `npm run typecheck`. Tests cover forged headers, wrong keys, wrong issuer/audience, expired and not-yet-valid tokens, refresh replay, redirect mismatch, missing PKCE, nonce mismatch, cookie prefix violations and key rotation. State what each test proves and what it does not.

## 8. Common Mistakes and Misconceptions

Treating Base64url as encryption; accepting `alg: none`; trusting `kid` to choose an algorithm; using a UUID as a session secret; leaving refresh tokens unrotated; wildcard redirect patterns; assuming OAuth proves identity; putting API keys in URLs.

## 9. References

[RFC 6749](https://www.rfc-editor.org/rfc/rfc6749), [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700), [OIDC Core](https://openid.net/specs/openid-connect-core-1_0.html), [RFC 7519](https://www.rfc-editor.org/rfc/rfc7519), [MDN Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie), [ASVS 5.0.0](https://asvs.owasp.org/), and the [stage references](references.md).

## Lesson

### 1. Motivation and problem

A developer decodes a JWT, reads `role: admin` from it and lets the request through. The token was never signed, or its signature was never checked. Elsewhere, a refresh token from a leaked log keeps working forever. Authentication succeeded, but the state that followed was built on trust instead of verification.

### 2. Mental model

A session keeps state on the server and gives the browser an opaque id. A signed token carries claims and proves they were not changed. Neither one is authorization: both answer "who", not "what may you do". Cookies decide how the browser carries state; none of their attributes authorize a request.

### 3. Technical explanation

Encoding transforms representation; signing proves integrity; encryption provides confidentiality. JWTs are usually signed, not encrypted, so their payload is readable — never put secrets there. Verification is a list of checks: allowed algorithm, known key, valid signature, expected issuer and audience, current time window, expected token type.

Sessions need rotation at login (fixation), rotation in use (theft), idle and absolute expiry, revocation tombstones, and invalidation after privilege changes. Refresh tokens need rotation and reuse detection because they live longer than access tokens.

OAuth separates four roles. The authorization code flow keeps tokens away from the browser URL, PKCE binds the code to the client, `state` binds it to the browser, and exact redirect matching stops code theft. OIDC adds an identity token whose `nonce` and subject must be checked.

### 4. Practical backend example

Secure modules: [sessions.ts](examples/secure/src/sessions.ts), [cookies.ts](examples/secure/src/cookies.ts), [jwt.ts](examples/secure/src/jwt.ts), [refresh.ts](examples/secure/src/refresh.ts), [oauth.ts](examples/secure/src/oauth.ts), [oidc.ts](examples/secure/src/oidc.ts), [apiKeys.ts](examples/secure/src/apiKeys.ts).

Vulnerable comparisons: [insecureSessions.ts](examples/vulnerable/src/insecureSessions.ts), [insecureTokens.ts](examples/vulnerable/src/insecureTokens.ts), [insecureOAuth.ts](examples/vulnerable/src/insecureOAuth.ts).

Diagrams are split into a [diagram index](diagrams/README.md) and seven focused flows rather than one massive picture.

### 5. Vulnerable versus secure implementation

> **Warning: Intentionally Vulnerable Training Code** — run these only in the local lab.

The vulnerable token path calls `Buffer.from(...).toString('base64url')` and "verifies" by decoding. An attacker edits `sub` to `admin` and we believe them. The vulnerable OAuth server uses a substring redirect check, optional `state` and reusable codes.

The secure path uses `jose` with an algorithm allowlist and a key ring, checks every claim, burns codes after one use, rotates refresh tokens and revokes families on replay. Each mitigation has limits: in-memory stores are not distributed, and mock issuers are not real providers.

### 6. Testing and verification

```sh
npm install
npm test
npm run typecheck
```

38 tests pass across 10 files. They prove behaviour in the lab, not compatibility with a real browser or provider.

### 7. Trade-offs and real-world context

Sessions are easy to revoke but need shared storage at scale. Signed tokens scale well but are hard to revoke before expiry. Short access tokens plus rotating refresh tokens are a common middle ground. Cookie prefixes depend on browser support; a clean scan never proves correct behaviour in every browser.

### 8. Common mistakes

Skipping issuer or audience checks; accepting algorithms from the token; reusing refresh tokens; storing tokens in browser storage without a threat model; wildcard redirects; treating OAuth as authentication.

### 9. Exercises and challenges

See [exercises/README.md](exercises/README.md). Complete reference answers with working code and tests are in [`solutions/`](../../solutions/learning-path/README.md).

### 10. Knowledge check

1. Why does Base64url decoding not verify a token?
2. Why are idle and absolute session timeouts both needed?
3. What does `state` protect, and what does PKCE protect?
4. Why revoke a whole refresh family on reuse?
5. What do the tests prove, and what do they not prove?

### 11. Cleanup

No servers or files are created. Remove experiment scripts and local `.env` files; never commit a real signing key.

### 12. Completion

This lesson is implemented and its tests were run. Record learner completion in [progress.md](../../docs/progress/progress.md).

## Navigation

- [Learning path](../README.md)
- [Previous stage: Stage 04](../04-authentication/README.md)
- [Curriculum Stage 05](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-05--session-cookie-jwt-and-oauth-security)
- [Diagram index](diagrams/README.md)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
- [Progress](../../docs/progress/progress.md)
