# Stage 05 — Session, Cookie, JWT, and OAuth Security

**Status:** Published — tests run; learner completion not recorded.
**Goal:** Understand common ways applications maintain authenticated state and delegate identity or authorization.
**Prerequisites:** [Stage 01](../01-web-and-network-foundations/README.md), [Stage 04](../04-authentication/README.md).
**Estimated time:** 120–150 minutes.

## Secure versus insecure — the core idea

We build **two versions of every important decision** in this stage. That is not because one file is "good" and the other "bad" — it is because a security theory only becomes real when you can point at the exact line that breaks it and the exact line that fixes it. The insecure file shows the root cause in isolation; the secure file shows the mitigation with its assumptions exposed.

The theory behind every pair is the same:

1. **Find the trust boundary.** Where does data or a decision cross from untrusted to trusted? A token arriving from a caller, a redirect URI, a cookie attribute — each is a claim, not a fact.
2. **Name the root cause, not the symptom.** "The admin role appeared" is a symptom. "The server trusted a client-supplied `sub` claim" is the root cause.
3. **State attacker capability.** What can someone do if the boundary is missing? Rewrite a claim, steal a refresh token, redirect a code, enumerate accounts.
4. **Explain the mitigation mechanism.** Signature verification, exact matching, single-use codes, rotation, expiry — and *why* each breaks the attack.
5. **Admit the limits.** In-memory stores, mock issuers, clock skew, browser support. No control is complete.
6. **Show the proof.** The test that fails on the insecure version and passes on the secure one.

| Topic | Insecure file | Secure file | Root cause in one line | Topic note |
|---|---|---|---|---|
| Sessions | `insecureSessions.ts` | `sessions.ts` | Caller chooses the session id | [01 — Sessions](topics/01-sessions.md) |
| Cookies | — | `cookies.ts` | Attributes trusted without validation | [02 — Cookies](topics/02-cookies.md) |
| JWT | `insecureTokens.ts` | `jwt.ts` | Encoding treated as signing | [03 — JWT](topics/03-jwt.md) |
| Refresh | `insecureTokens.ts` | `refresh.ts` | Long-lived token never rotated | [04 — Refresh](topics/04-refresh.md) |
| OAuth | `insecureOAuth.ts` | `oauth.ts` | Redirect matched loosely, code reusable | [05 — OAuth](topics/05-oauth.md) |
| OIDC | `insecureTokens.ts` | `oidc.ts` | Any JWT accepted as identity | [06 — OIDC](topics/06-oidc.md) |
| API keys | `insecureOAuth.ts` | `apiKeys.ts` | Credential placed in a URL | [07 — API keys](topics/07-api-keys.md) |

Read the stage README for the map and the shared theory; open a topic note when you want the full explanation of one pair. This two-layer shape is recorded in [ADR-0010](../../docs/design-decisions/ADR-0010-two-layer-stage-documentation.md).

## 1. Stage Overview

This stage teaches how applications keep authenticated state and delegate access. It matters because a token lifecycle mistake turns a valid login into long-lived access. After it, the learner can choose a state mechanism, validate tokens correctly, and separate OAuth, OIDC and JWT.

## 2. Prerequisites

Stage 01 for HTTP headers and CORS; Stage 04 for identity and credential storage. Signing versus encryption is introduced here.

## 3. Learning Objectives

- Compare server-side sessions with signed tokens across storage, revocation, expiry and browser implications.
- Explain session fixation, rotation, idle and absolute timeouts, concurrent sessions and logout.
- Set cookie attributes and prefixes correctly without treating them as authorization.
- Validate JWT signature, algorithm, `iss`, `aud`, `exp`, `nbf`, `typ`, `kid` and key rotation.
- Implement refresh rotation, reuse detection and family revocation.
- Describe OAuth authorization code with PKCE, exact redirects, `state`, `nonce` and mix-up defence.
- Explain OIDC ID token validation and API key hashing, scopes, rotation and limits.

## 4. Topics and Subtopics

Seven topic notes carry the depth: [sessions](topics/01-sessions.md), [cookies](topics/02-cookies.md), [JWT](topics/03-jwt.md), [refresh](topics/04-refresh.md), [OAuth](topics/05-oauth.md), [OIDC](topics/06-oidc.md), [API keys](topics/07-api-keys.md). Each explains the concept, why it matters, the failure mode, the mechanism, attacker impact, mitigation and limits.

## 5. Practical Backend Context

Seven focused secure modules and three vulnerable modules, all in memory with fake issuers, dummy tokens and a mock key ring. `jose` handles secure cryptography. Diagrams are split into an [index](diagrams/README.md) and seven focused flows.

## 6. Practical Labs and Implementation Plan

Labs 1–6 map directly to the topic notes: session lifecycle, cookie attributes, JWT checks, refresh rotation, OAuth/OIDC and API keys. Each has a vulnerable example where meaningful, a secure implementation and negative tests. The design exercise asks the learner to choose a state mechanism for a multi-tenant API. Do not implement any of this as one giant application.

## 7. Testing and Verification

Run `npm install`, `npm test`, `npm run typecheck`. Tests cover forged headers, wrong keys, wrong issuer/audience, expiry, refresh replay, redirect mismatch, missing PKCE, nonce mismatch and key rotation. State what they prove and what they do not.

## 8. Common Mistakes and Misconceptions

Treating Base64url as encryption; accepting `alg: none`; trusting `kid` to choose an algorithm; using a UUID as a session secret; leaving refresh tokens unrotated; wildcard redirects; assuming OAuth proves identity; putting API keys in URLs.

## 9. References

[RFC 6749](https://www.rfc-editor.org/rfc/rfc6749), [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700), [OIDC Core](https://openid.net/specs/openid-connect-core-1_0.html), [RFC 7519](https://www.rfc-editor.org/rfc/rfc7519), [MDN Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie), [ASVS 5.0.0](https://asvs.owasp.org/), and the [stage references](references.md).

## Lesson

### 1. Motivation and problem

A developer decodes a JWT, reads `role: admin` and lets the request through. The token was never verified. Elsewhere a refresh token from a leaked log keeps working forever. Authentication succeeded, but the state built after it was trust rather than verification.

### 2. Mental model

A session keeps state on the server and gives the browser an opaque id. A signed token carries claims and proves they were not changed. Neither is authorization: both answer "who", not "what may you do". Cookie attributes decide how the browser carries state; none authorizes a request.

### 3. Technical explanation

Encoding changes representation; signing proves integrity; encryption provides confidentiality. JWT payloads are readable, so never put secrets in them. Verification means: allowed algorithm, known key, valid signature, expected issuer and audience, current time window, expected type. Sessions need rotation, two expiry clocks, revocation tombstones and invalidation after privilege changes. OAuth's authorization code keeps tokens out of URLs; PKCE binds the code to the client, `state` to the browser, and exact redirect matching stops theft.

### 4. Practical backend example

Secure modules: [sessions.ts](examples/secure/src/sessions.ts), [cookies.ts](examples/secure/src/cookies.ts), [jwt.ts](examples/secure/src/jwt.ts), [refresh.ts](examples/secure/src/refresh.ts), [oauth.ts](examples/secure/src/oauth.ts), [oidc.ts](examples/secure/src/oidc.ts), [apiKeys.ts](examples/secure/src/apiKeys.ts). Vulnerable comparisons are in `examples/vulnerable/src/`.

### 5. Vulnerable versus secure implementation

See the comparison table above and the seven topic notes. Every difference is backed by a test that fails on the insecure version.

### 6. Testing and verification

38 tests pass across 10 files. They prove lab behaviour, not real-browser or real-provider behaviour.

### 7. Trade-offs and real-world context

Sessions revoke easily but need shared storage. Signed tokens scale but are hard to revoke early. Short access tokens plus rotating refresh tokens are the common middle ground. Cookie prefixes depend on browser support.

### 8. Common mistakes

Skipping issuer/audience checks; accepting algorithms from the token; reusing refresh tokens; wildcard redirects; treating OAuth as authentication.

### 9. Exercises and challenges

See [exercises/README.md](exercises/README.md) and the [worked solutions](../../solutions/learning-path/README.md).

### 10. Knowledge check

1. Why does Base64url decoding not verify a token?
2. Why are idle and absolute session timeouts both needed?
3. What does `state` protect, and what does PKCE protect?
4. Why revoke a whole refresh family on reuse?
5. What do the tests prove, and what do they not prove?

### 11. Cleanup

No servers or files are created. Remove experiment scripts and local `.env` files; never commit a real signing key.

### 12. Completion

Implemented and tested. Record learner completion in [progress.md](../../docs/progress/progress.md).

## Navigation

- [Learning path](../README.md)
- [Previous stage: Stage 04](../04-authentication/README.md)
- [Topic notes index](topics/README.md)
- [Diagram index](diagrams/README.md)
- [Curriculum Stage 05](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-05--session-cookie-jwt-and-oauth-security)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
- [Progress](../../docs/progress/progress.md)
