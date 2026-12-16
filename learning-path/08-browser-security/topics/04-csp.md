# 04 — Content Security Policy

## 1. The Problem

An XSS payload gets through. A CSP was set, so the team assumed the page was safe — but the policy says `script-src * 'unsafe-inline' 'unsafe-eval'`. The injected inline script runs anyway. A control that exists only in a header is not the same as a control that works.

## 2. The Concept

CSP tells the browser which resources a page may load and execute. It is **defence in depth** after output encoding, not a replacement for it.

- **Fetch directives** control scripts, styles, images and other resource types. `default-src` is the fallback.
- **Strict CSP** uses a fresh, unpredictable nonce (or a hash) for every response. Only script tags carrying that nonce execute, so an injected tag cannot guess its way in.
- **`object-src 'none'` and `base-uri 'none'`** block plugin embeds and base-tag overrides, both common XSS tricks.
- **`unsafe-inline` and `unsafe-eval`** defeat much of the purpose. A nonce also causes browsers to ignore `unsafe-inline`.
- **`frame-ancestors 'none'`** stops framing (clickjacking); it supersedes `X-Frame-Options`.
- **`upgrade-insecure-requests`** upgrades mixed content, but is not a substitute for HSTS.
- **Report-only** mode sends violations without blocking. Roll out in report-only first, then enforce.

Nonce-bearing responses must not be stored in shared caches, or everyone receives the same nonce. Trusted Types can further restrict DOM injection sinks, but a permissive policy defeats it.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureCsp.ts`](../examples/vulnerable/src/insecureCsp.ts):

```ts
return "default-src *; script-src * 'unsafe-inline' 'unsafe-eval'";
```

Why it fails: any host may supply script, inline script is allowed, and `eval()` works. An injected `<script>` needs no nonce at all. The same file tries to stop framing with a `<meta>` tag — browsers ignore meta tags for framing.

## 4. Secure Solution

[`examples/secure/src/csp.ts`](../examples/secure/src/csp.ts):

```ts
return [
  `script-src 'nonce-${options.nonce}'`,
  "object-src 'none'",
  "base-uri 'none'",
  `frame-ancestors '${options.frameAncestors ?? 'none'}'`,
].join('; ');
```

- The nonce is random per response and inserted only into server-written `<script>` tags.
- `scriptWouldExecute` models the browser: no matching nonce, no execution.
- `cspHeaderName` distinguishes report-only from enforced, and `nonceIsFresh` rejects a reused or guessable value.

## 5. Verification

[`examples/secure/tests/csp.test.ts`](../examples/secure/tests/csp.test.ts) checks the strict directives, report-only naming, nonce freshness, unsafe-keyword rejection and script execution decisions. The vulnerable tests show the permissive policy and the useless meta tag.

**Key takeaways:** strict nonce or hash policies beat large allowlists; no unsafe keywords; nonces must be fresh; deploy report-only first; CSP is a second chance, not the first control.

Diagram: [04 — CSP](../diagrams/04-csp.md). Sources: [MDN CSP guide](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) (last modified 12 Dec 2026), [OWASP XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html).
