# 05 — Security headers and content types

## 1. The Problem

An API returns JSON but labels it `text/html`. A browser that renders it, or a proxy that sniffs it, can treat part of the body as markup. Elsewhere an obsolete `X-Frame-Options: ALLOW-FROM` directive makes the developer feel protected while modern browsers ignore it completely. The header existed; the protection did not.

## 2. The Concept

Security headers are hints that change browser behaviour. They are defence in depth and never replace server-side checks:

- **`X-Content-Type-Options: nosniff`** stops a browser from reinterpreting a declared type. The first control is still to send the *correct* `Content-Type` — `application/json` for JSON.
- **`X-Frame-Options: DENY`** or `SAMEORIGIN` is the widely supported framing control. `ALLOW-FROM` is obsolete and fails open in modern browsers. CSP `frame-ancestors` is the modern replacement.
- **`Strict-Transport-Security`** tells browsers to use HTTPS before any request goes out. A long `max-age` is deliberate; HSTS has no effect if the site is served over plain HTTP.
- **`Referrer-Policy`** limits how much URL information leaves with cross-site requests — important when URLs might contain tokens.
- **CSP** can also carry framing and upgrade directives (topics 04 and 06).

A framework or a misconfigured proxy can strip these headers. Verify them on the responses you actually send, on every route.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureHeaders.ts`](../examples/vulnerable/src/insecureHeaders.ts):

```ts
'X-Frame-Options': 'ALLOW-FROM https://friend.test',
return { headers: { 'Content-Type': 'text/html' }, body: JSON.stringify(payload) };
```

Why it fails: the framing value is ignored, `nosniff` is absent, and JSON is labelled as HTML.

## 4. Secure Solution

[`examples/secure/src/securityHeaders.ts`](../examples/secure/src/securityHeaders.ts):

```ts
return {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': options.frame,
  'Strict-Transport-Security': `max-age=${maxAge}; includeSubDomains`,
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};
```

- `jsonResponse` sets `Content-Type: application/json` and includes the same headers. The content type is the first control; `nosniff` the second.
- A too-short HSTS lifetime is refused rather than shipped as a placebo.
- `wouldSniff` models the risk so tests can show why the label matters.

## 5. Verification

[`examples/secure/tests/securityHeaders.test.ts`](../examples/secure/tests/securityHeaders.test.ts) checks nosniff, framing, HSTS, referrer policy, JSON labelling and sniffing risk. The vulnerable tests show the obsolete directive and wrong type.

**Key takeaways:** correct content types first; nosniff as backup; use `DENY`/`SAMEORIGIN`, not `ALLOW-FROM`; long HSTS; headers assist but never authorize. Deployment-level header hardening returns in Stage 15.

Diagram: [05 — Headers](../diagrams/05-headers.md). Sources: [OWASP HTTP Headers Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html), [MDN Strict-Transport-Security](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security).
