# 07 — Host header and proxy trust

## 1. The Problem

A password-reset email builds its link from the request's `Host` header. An attacker sends `Host: evil.example`, and the victim receives a reset link pointing at the attacker's server. In another service, the application trusts `X-Forwarded-For` to decide whether a caller is an administrator — but that header came straight from the client, so claiming `127.0.0.1` grants admin.

## 2. The Concept

The `Host` header tells a server which virtual host the client wants. It is chosen by the client:

- **Allowlist hostnames.** Accept only names your service actually serves. Reject missing or repeated `Host` headers, CR/LF and other control bytes, userinfo, absolute-form request targets (`GET http://evil/ HTTP/1.1`) and protocol-relative forms (`//evil/`).
- **Keep ports explicit.** Accept only the ports the service listens on, typically 80 and 443.
- **Do not build links or security decisions from it.** Use a configured canonical origin. If a proxy rewrites `Host`, configure which headers it sets rather than trusting what arrives.
- **Forwarding headers are claims too.** Trust `X-Forwarded-For` only when the socket peer is a proxy you control. Walk from the right; the rightmost entry that is not one of your proxies is the client that your proxy appended. A value the caller put on the left cannot replace it.
- **Beware proxy/backend disagreement.** Confusion about where a request begins or ends is the sibling problem in [08 — Request framing](08-framing.md).

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureHostHeader.ts`](../examples/vulnerable/src/insecureHostHeader.ts) splits any `Host` at the first colon, accepts absolute-form targets, and returns the leftmost `X-Forwarded-For` value. The tests show an unowned host and a spoofed client address being accepted.

## 4. Secure Solution

[`examples/secure/src/hostHeader.ts`](../examples/secure/src/hostHeader.ts):

- `validateHostHeader` rejects arrays, injection characters, absolute forms and unlisted hosts; it handles bracketed IPv6 and allowed ports.
- `isOriginForm` requires a single leading slash and no control characters.
- `trustedClientIp` ignores forwarding headers unless the socket peer is a trusted proxy, then takes the rightmost non-proxy entry.

## 5. Verification

[`examples/secure/tests/hostHeader.test.ts`](../examples/secure/tests/hostHeader.test.ts) proves unknown hosts, extra ports, CRLF, absolute forms and duplicate headers are refused, origin-form checks work, and a caller-controlled leftmost forwarding value is ignored. The vulnerable tests show those values being trusted.

**Key takeaways:** allowlist `Host`, use a configured origin for links, and trust forwarding headers only behind proxies you own. Stage 15 covers trusted-proxy configuration in more depth.

Diagram: [07 — Host header](../diagrams/07-host.md). Sources: [OWASP HTTP Headers Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html), [MDN Host header](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Host).
