# 02 — Cookie security

## The vulnerable decision

There is no single insecure cookie module. The failure pattern is treating `Set-Cookie` as a mere convenience: `Set-Cookie: sid=abc` with no flags, or `SameSite=None` without `Secure`, or `__Host-` with a `Domain`.

## The secure decision

[`examples/secure/src/cookies.ts`](../examples/secure/src/cookies.ts) refuses invalid combinations and provides a strict default:

```ts
{
  name: '__Host-session',
  secure: true,
  httpOnly: true,
  sameSite: 'Lax',
  path: '/',
}
```

## Root cause

Cookie attributes are browser instructions, not server checks. Omitting one does not produce an error in our code — the browser silently behaves more permissively. That gap between "we wrote a cookie" and "we meant a limited cookie" is the flaw.

## Trust boundary crossed

Server → browser → subsequent requests. The browser decides when to attach a cookie based on attributes; the server never sees that decision.

## Attacker capability

Without `HttpOnly`, XSS can read the session cookie. Without `Secure`, a network attacker can capture it over HTTP. With `SameSite=None`, cross-site requests carry it, helping CSRF. A broad `Domain` exposes it to sibling subdomains. A persistent `Max-Age` survives browser restarts.

## Mitigation mechanism

- `HttpOnly` blocks JavaScript reads; `Secure` limits transport to HTTPS.
- `SameSite=Lax` stops cookies on cross-site POSTs; `None` requires `Secure`.
- Host-only cookies omit `Domain`, so subdomains cannot receive them.
- Prefixes are browser-enforced promises: `__Secure-` requires HTTPS; `__Host-` adds `Path=/` and forbids `Domain`.
- Validation throws when a requested combination is invalid instead of shipping a quietly weaker cookie.

## Trade-offs and limits

`SameSite=Strict` is strongest but breaks legitimate cross-site navigation. Prefixes depend on browser support. `Secure` does not protect a cookie stored on disk, and `Path` is not an authorization boundary. Stage 08 covers XSS/CSRF defences that these attributes only support.

## Source

[MDN Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie) — attributes, prefixes and browser behaviour, page last modified 1 Sep 2026.

## Proof and further reading

- Diagram: [02 — Cookies](../diagrams/02-cookies.md)
- Test: [`examples/secure/tests/cookies.test.ts`](../examples/secure/tests/cookies.test.ts)
