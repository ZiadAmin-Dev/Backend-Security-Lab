# 08 — Request smuggling and framing

## 1. The Problem

A front end reads a request body using `Content-Length: 6`. The back end prefers `Transfer-Encoding: chunked`. The two components disagree about where the first request ends, so the leftover bytes are treated as the start of the next request on that shared connection — a request the attacker never sent through the front-end controls. It can bypass access checks enforced only at the proxy, capture another user's request, or poison a cache.

## 2. The Concept

Request smuggling, or desynchronisation, is a parsing-disagreement bug, not a payload to filter:

- **One length, agreed by everyone.** A request may be delimited by `Content-Length` or by `Transfer-Encoding: chunked`, never both. Reject requests carrying both.
- **Strict framing rules.** Reject multiple or invalid `Content-Length` values, a `Transfer-Encoding` whose final coding is not `chunked`, whitespace between a header name and its colon, obsolete line folding, and bare CR or LF in headers.
- **HTTP/2 downgrade.** When a front end rewrites HTTP/2 into HTTP/1.1, validate the result: no connection-specific headers, no CR/LF/NUL in values, lowercase header names, and a `content-length` matching the DATA frame length.
- **Handle connections defensively.** Read or discard every request body even on endpoints that normally have none. Close the connection after a framing error instead of reusing it.
- **Enforce authorization in the application**, not only in the proxy — a smuggled request never traverses front-end checks.

Most of these controls live in the proxy, load balancer or HTTP server, not in application code. Their configuration is part of your security boundary. Deeper testing belongs in Stage 18.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureFraming.ts`](../examples/vulnerable/src/insecureFraming.ts) lets `Content-Length` win when both headers are present, ignores an obfuscated `Transfer-Encoding ` name, and reuses the socket after an error. The tests show all three.

## 4. Secure Solution

[`examples/secure/src/framing.ts`](../examples/secure/src/framing.ts):

- `framingDecision` rejects ambiguity with a reason instead of guessing which parser wins.
- `h2DowngradeSafe` applies RFC 9113 field validity to downgraded requests.
- `bodyHandling` always drains the body and closes the connection on a framing error.

This is a model of header decisions; no real HTTP server starts, so it proves the rule, not a product's implementation.

## 5. Verification

[`examples/secure/tests/framing.test.ts`](../examples/secure/tests/framing.test.ts) proves CL+TE, duplicate lengths, wrong final coding, obfuscated names, folded lines and control bytes are rejected; it also checks the HTTP/2 downgrade rules and defensive connection handling. The vulnerable tests show the desync-friendly choices.

**Key takeaways:** remove framing ambiguity, validate downgrades, drain bodies, close on errors, and keep authorization in the application. The related host-header confusion is in [07 — Host header](07-host-header.md).

Diagram: [08 — Framing](../diagrams/08-framing.md). Sources: [OWASP HTTP Request Smuggling Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Request_Smuggling_Prevention_Cheat_Sheet.html), [RFC 9112 §6.3](https://www.rfc-editor.org/rfc/rfc9112.html#section-6.3), [CWE-444](https://cwe.mitre.org/data/definitions/444.html).
