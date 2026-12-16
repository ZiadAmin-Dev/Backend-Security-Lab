# 02 — Cross-Site Request Forgery

## 1. The Problem

A victim is logged in. An attacker sends them a page with a form that posts to `/transfer`. The browser attaches the victim's session cookie, so the server sees a perfectly authenticated request — and moves the money. The victim never clicked anything on the real site.

CSRF works because browsers attach credentials automatically. The server cannot distinguish "the user meant this" from "another site triggered this" unless the request carries something the attacker cannot supply.

## 2. The Concept

- **State-changing requests** need a proof of intent. GET, HEAD and OPTIONS should not change state; if they do, they need the same protection.
- **Synchronizer token** — a server-generated, secret, unpredictable value stored in the session and sent in a header or form field. Per-request tokens are stronger but hurt the Back button; per-session tokens are common.
- **Signed double-submit cookie** — a session-bound HMAC token, sent back in a header or field, not read from the cookie alone. A naive "cookie equals parameter" pattern is bypassable when an attacker controls a sibling subdomain.
- **SameSite** cookies withhold credentials from many cross-site requests. Useful, but not proof of intent and not sufficient alone.
- **Fetch Metadata** (`Sec-Fetch-Site`) is a browser-provided hint about the request's context. A state-changing `cross-site` request can be refused. Older browsers omit it, so a fallback to origin checks and tokens is required.
- **Origin / Referer validation** is defence in depth. Compare exactly; `includes()` accepts a lookalike host. Referer can be absent.

XSS defeats CSRF tokens: script on the page can read the token and include it. Fix XSS first, then keep the token.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureCsrf.ts`](../examples/vulnerable/src/insecureCsrf.ts):

```ts
export function changeState(_token: string | undefined): string { /* no check */ }
return referer?.includes('good.example') ?? false;
```

Why it fails: no token is required, the Referer check accepts `good.example.evil.test`, and a GET can change state through a link or prefetch.

## 4. Secure Solution

[`examples/secure/src/csrf.ts`](../examples/secure/src/csrf.ts) uses a signed double-submit token:

```ts
const a = Buffer.from(submitted, 'hex');
const b = Buffer.from(expected, 'hex');
return a.length === b.length && timingSafeEqual(a, b);
```

- The token is bound to a session id, so a valid token for one user fails for another.
- The HMAC uses a server-only key, and comparison is constant time to avoid byte-by-byte recovery.
- `checkOrigin` compares exactly. `checkFetchMetadata` refuses cross-site state changes and fails closed when the header is absent.
- `requireStateChange` is a single gate: unsafe methods without a valid token are refused.

## 5. Verification

[`examples/secure/tests/csrf.test.ts`](../examples/secure/tests/csrf.test.ts) proves session binding, rejection of forged and missing tokens, exact origin matching, Fetch Metadata decisions and the method gate. The vulnerable tests show the same forgeries succeeding.

**Key takeaways:** require intent on every state change; bind tokens to sessions; compare in constant time; layer SameSite, Fetch Metadata and origin checks — none alone is the answer. Stage 05 covered cookies and sessions; Stage 06 covers the authorization that must still run server-side.

Diagram: [02 — CSRF](../diagrams/02-csrf.md). Sources: [OWASP CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html), [MDN Fetch Metadata](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Fetch_metadata).
