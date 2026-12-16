# 02 — Cookie security

## 1. The Problem

You build a login endpoint that sets `Set-Cookie: sid=abc123`. It works in development. In production:

- a script on the page reads `document.cookie` and steals `sid` during an XSS attack;
- a link in an email causes a cross-site POST that quietly includes the cookie and transfers money;
- the cookie is sent over plain HTTP on the office Wi-Fi;
- a subdomain owned by another team can receive the cookie because `Domain` was set too broadly.

Nothing in the server code reported an error. The browser simply applied weaker rules because the cookie attributes were missing. That is the problem: **a cookie is a set of instructions to the browser, and missing instructions are not neutral — they are permissive.**

## 2. The Concept

A **cookie** is a small name/value pair the browser stores and sends back on later requests. The `Set-Cookie` response header carries attributes:

- `Secure` — send only over HTTPS (localhost is an exception).
- `HttpOnly` — JavaScript cannot read the cookie. It is still sent with requests, which is why XSS cannot simply be ignored.
- `SameSite=Strict|Lax|None` — controls cross-site sending. `Lax` permits top-level safe navigations; `None` permits everything and **requires** `Secure`.
- `Domain` and `Path` — define which hosts and paths receive the cookie. Omitting `Domain` makes it **host-only**, which is stricter.
- `Max-Age`/`Expires` — make it persistent; without them it is a session cookie.
- **Prefixes** — names starting with `__Secure-` must be set with `Secure` from HTTPS; `__Host-` additionally forbids `Domain` and requires `Path=/`.

None of these authorize anything. They reduce theft and unwanted sending; the server still checks permissions.

## 3. Vulnerable Code

A typical insecure header looks like this:

```http
Set-Cookie: sid=abc123; SameSite=None
```

And a naive serializer might produce it like this:

```ts
function cookie(name: string, value: string) {
  return `${name}=${value}`; // no attributes at all
}
```

Why it fails: `SameSite=None` without `Secure` is rejected or downgraded by browsers, so cross-site requests still carry the cookie. With no `HttpOnly`, any script on the page can read it. A `Domain=example.test` would expose it to every subdomain.

Exploitation: put a `<script>` in a comment field that reads `document.cookie` and sends it to the attacker, or host a page that auto-submits a POST to the victim bank — the browser attaches the cookie because nothing restricted cross-site sending.

## 4. Secure Solution

[`examples/secure/src/cookies.ts`](../examples/secure/src/cookies.ts) refuses unsafe combinations and offers a strict default:

```ts
if (sameSite === 'None' && !secure) {
  throw new Error('SameSite=None requires Secure');
}
if (name.startsWith('__Host-')) {
  if (!secure) throw new Error('__Host- cookies require Secure');
  if (options.domain !== undefined) throw new Error('__Host- cookies must not set Domain');
}
if (/[\r\n;]/.test(value)) throw new Error('Invalid cookie value');

export function safeSessionCookie(value: string): string {
  return serializeCookie({
    name: '__Host-session', value, secure: true,
    httpOnly: true, sameSite: 'Lax', path: '/',
  });
}
```

What each line buys you:

- The first check prevents a cookie that browsers would ignore or treat more permissively than intended.
- The `__Host-` checks make the cookie host-only and HTTPS-only, so a compromised sibling subdomain cannot read or override it.
- The newline/semicolon check stops header injection through a value the application copied from user input.
- `HttpOnly` removes the easiest XSS payoff; it does **not** fix XSS itself (Stage 08).
- `Lax` keeps normal navigation working while blocking cross-site POSTs. Use `Strict` only when the usability cost is acceptable.

## 5. Verification

[`examples/secure/tests/cookies.test.ts`](../examples/secure/tests/cookies.test.ts) proves:

- the default header contains `__Host-`, `Secure`, `HttpOnly`, `SameSite=Lax`, `Path=/` and **no** `Domain`;
- `SameSite=None` without `Secure` throws;
- `__Host-` with a `Domain` throws;
- a cookie header parses back to the original values.

These tests verify the string our server would emit. They cannot prove a particular browser's behaviour — that is why the source is MDN rather than our test suite.

**Key takeaways:** attributes are browser instructions, not authorization; `HttpOnly` limits XSS damage but does not prevent XSS; `SameSite` limits CSRF but does not replace tokens; host-only is safer than a broad domain; prefixes depend on browser support.

Diagram: [02 — Cookies](../diagrams/02-cookies.md). Source: [MDN Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie).
