# Stage 08 — Browser-Related Security and Cross-Origin Attacks

**Status:** Published — tests run; learner completion not recorded.
**Goal:** Understand browser security controls and attacks that involve browser behaviour, cookies or cross-origin requests.
**Prerequisites:** [Stage 01](../01-web-and-network-foundations/README.md), [Stage 04](../04-authentication/README.md), [Stage 05](../05-sessions-and-tokens/README.md), [Stage 06](../06-authorization/README.md).
**Estimated time:** 150–180 minutes.

## Secure versus insecure — the core idea

We build **two versions of every important decision** in this stage. That is not because one file is "good" and the other "bad" — it is because a security theory only becomes real when you can point at the exact line that breaks it and the exact line that fixes it. The insecure file shows the root cause in isolation; the secure file shows the mitigation with its assumptions exposed.

The theory behind every pair is the same:

1. **Find the boundary.** Who owns this decision — the browser, the server, or both? A header, a value, a redirect target — each is a claim, not a fact.
2. **Name the root cause, not the symptom.** "The cross-origin page read the data" is a symptom. "We reflected the Origin with credentials" is the root cause.
3. **State attacker capability.** Add markup, forge a form, reflect an origin, inject a script, frame a page, plant a lookalike URL, read a token from storage.
4. **Explain the mitigation mechanism.** Output encoding, session-bound tokens, origin allowlists, nonces, framing headers, key-based redirects, careful storage — and *why* each breaks the attack.
5. **Admit the limits.** No real browser is run. These tests model browser decisions; they cannot prove a specific browser's implementation.
6. **Show the proof.** The test that fails on the insecure version and passes on the secure one.

| Topic | Insecure file | Secure file | Root cause in one line | Topic note |
|---|---|---|---|---|
| XSS contexts | `insecureXss.ts` | `xssContexts.ts` | Value pasted into markup; one blacklist | [01 — XSS contexts](topics/01-xss-contexts.md) |
| CSRF | `insecureCsrf.ts` | `csrf.ts` | Cookie treated as proof of intent | [02 — CSRF](topics/02-csrf.md) |
| CORS | `insecureCors.ts` | `cors.ts` | Origin reflected with credentials | [03 — CORS](topics/03-cors.md) |
| CSP | `insecureCsp.ts` | `csp.ts` | Inline script and eval allowed | [04 — CSP](topics/04-csp.md) |
| Security headers | `insecureHeaders.ts` | `securityHeaders.ts` | Obsolete framing value, wrong content type | [05 — Headers](topics/05-security-headers.md) |
| Clickjacking | `insecureCsp.ts`, `insecureHeaders.ts` | `framing.ts` | Frame-buster and meta tag treated as defenses | [06 — Clickjacking](topics/06-clickjacking.md) |
| Open redirects | `insecureRedirect.ts` | `redirects.ts` | Prefix check trusted over parsed components | [07 — Redirects](topics/07-open-redirects.md) |
| Browser storage | `insecureStorage.ts` | `browserStorage.ts` | Long-lived token where script can read it | [08 — Storage](topics/08-browser-storage.md) |

Read the stage README for the map and the shared theory; open a topic note when you want the full explanation of one pair. This two-layer shape is recorded in [ADR-0010](../../docs/design-decisions/ADR-0010-two-layer-stage-documentation.md).

## 1. Stage Overview

This stage teaches which decisions belong to the browser and which to the server. It matters because a logically correct API can still be unsafe when rendered in a page or called cross-origin. After it, the learner can pick the right control for each hop and explain why CORS, headers and CSP do not replace authorization.

## 2. Prerequisites

Stage 01 for origins, cookies and preflight; Stages 04 and 05 for identity, sessions and cookie attributes; Stage 06 for the server-side authorization that every request still needs.

## 3. Learning Objectives

- Explain stored, reflected and DOM-based XSS and apply encoding per output context.
- Implement session-bound CSRF tokens with constant-time verification, origin and Fetch Metadata checks.
- Explain that CORS is a browser read policy, not authentication or authorization.
- Configure a strict nonce-based CSP and explain its limits.
- Apply nosniff, framing and HSTS headers with correct content types.
- Prevent open redirects and choose safe browser storage for tokens.

## 4. Topics and Subtopics

Eight topic notes carry the depth: [XSS contexts](topics/01-xss-contexts.md), [CSRF](topics/02-csrf.md), [CORS](topics/03-cors.md), [CSP](topics/04-csp.md), [headers](topics/05-security-headers.md), [clickjacking](topics/06-clickjacking.md), [redirects](topics/07-open-redirects.md), [storage](topics/08-browser-storage.md). Each explains the concept, why it matters, the failure mode, the mechanism, attacker impact, mitigation and limits.

## 5. Practical Backend Context

Eight focused secure modules and seven vulnerable modules, all in memory with fake origins, sessions and tokens. Browser decisions are pure functions; no real browser, cookie jar, CSP engine or network service is contacted. No runtime dependency is added. Diagrams are split into an [index](diagrams/README.md) and eight focused flows.

## 6. Practical Labs and Implementation Plan

Labs 1–4 map to the stage README's plan: XSS contexts, CSRF, CORS, and headers/CSP. The remaining modules cover clickjacking, redirects and storage. Each has a vulnerable example, a secure implementation and negative tests. The design exercise asks the learner to classify each control as browser-enforced, server-enforced or both. Do not build a real web application here.

## 7. Testing and Verification

Run `npm install`, `npm test`, `npm run typecheck`. The 50 tests across 15 files prove that hostile text stays text, tokens are bound to sessions, CORS never becomes authorization, CSP blocks un-nonced scripts, framing is refused and redirects use fixed targets. They explicitly do **not** prove real browser behaviour.

## 8. Common Mistakes and Misconceptions

Treating CORS as API authorization; relying on a generic input blacklist for XSS; wildcard CORS with credentials; assuming SameSite alone stops CSRF; trusting a frame-buster; using prefix checks for redirects; placing long-lived tokens in localStorage; treating headers as a substitute for server checks.

## 9. References

[OWASP XSS Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html), [OWASP CSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html), [MDN CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS), [MDN CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP), [OWASP Clickjacking Defense](https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html), [OWASP ASVS 5.0.0](https://asvs.owasp.org/) and the [stage references](references.md).

## Lesson

### 1. Motivation and problem

A cross-origin page reads account data because an Origin was reflected. A form transfers money with no proof of intent. A name becomes markup. A link that starts with the trusted domain ends somewhere else. Each request passed the server's checks — the browser did something the server never modelled.

### 2. Mental model

Some decisions are made by the browser: whether script may read a response, whether a script may execute, whether a page may be framed. Some are made by the server: identity, authorization, redirect targets, what gets rendered. Controls in one column never substitute for the other.

### 3. Technical explanation

Encode at output for the exact context and prefer text sinks. Require a session-bound token plus origin signals for state changes. Allowlist exact CORS origins with credentials and `Vary`. Use a fresh nonce in CSP and refuse unsafe keywords. Set nosniff, framing and HSTS headers with correct content types. Refuse framing with headers, not scripts. Map redirect keys to fixed targets. Put secrets where script cannot read them, and keep the CSRF defence that cookies require.

### 4. Practical backend example

Secure modules: [xssContexts.ts](examples/secure/src/xssContexts.ts), [csrf.ts](examples/secure/src/csrf.ts), [cors.ts](examples/secure/src/cors.ts), [csp.ts](examples/secure/src/csp.ts), [securityHeaders.ts](examples/secure/src/securityHeaders.ts), [framing.ts](examples/secure/src/framing.ts), [redirects.ts](examples/secure/src/redirects.ts), [browserStorage.ts](examples/secure/src/browserStorage.ts). Vulnerable comparisons are in `examples/vulnerable/src/`.

### 5. Vulnerable versus secure implementation

See the comparison table above and the eight topic notes. Every difference is backed by a test that fails on the insecure version.

### 6. Testing and verification

50 tests pass across 15 files. The worked solution adds 6 tests. They prove modelled decisions, not real browser behaviour.

### 7. Trade-offs and real-world context

Strict CSP needs per-response nonces and cache care. Per-request CSRF tokens hurt the Back button; per-session ones are easier but live longer. Explicit CORS origins require maintenance. HttpOnly cookies solve token theft but add CSRF. Header hardening can break legacy pages, so deploy it with reporting first.

### 8. Common mistakes

Reflecting Origin; wildcard with credentials; checking a role only in the browser; trusting a prefix for redirects; using a meta tag for framing; putting a bearer token in localStorage; assuming CSP fixes XSS.

### 9. Exercises and challenges

See [exercises/README.md](exercises/README.md) and the [worked solutions](../../solutions/learning-path/README.md).

### 10. Knowledge check

1. Why does CORS not protect a server from a non-browser client?
2. Why is a cookie not proof that the user meant a request?
3. Why does `unsafe-inline` undermine a nonce-based CSP?
4. Why is SameSite not a clickjacking defense?
5. What do these tests prove, and what do they not prove?

### 11. Cleanup

No servers, browsers or files are created. Remove experiment scripts and local `.env` files; never commit real tokens, origins or session values.

### 12. Completion

Implemented and tested. Record learner completion in [progress.md](../../docs/progress/progress.md).

## Navigation

- [Learning path](../README.md)
- [Previous stage: Stage 07](../07-input-validation-and-injection/README.md)
- [Next stage: Stage 09](../09-rest-api-security/README.md)
- [Topic notes index](topics/README.md)
- [Diagram index](diagrams/README.md)
- [Curriculum Stage 08](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-08--browser-related-security-and-cross-origin-attacks)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
- [Progress](../../docs/progress/progress.md)
