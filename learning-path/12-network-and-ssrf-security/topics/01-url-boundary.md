# 01 — The URL boundary

## 1. The Problem

A URL preview service asks for a link and fetches its title. Someone submits `http://2130706433/admin`. Your code blocks the string `127.0.0.1`, so it sails through — but `2130706433` is 127.0.0.1 in decimal. Another submission, `http://good.example@evil.example/`, looks harmless to a hand-written `startsWith('good.example')` check while the real host is `evil.example`. The URL string is a claim about a destination. It is not the destination.

## 2. The Concept

Parse a URL with one standards-compliant parser, then keep only the parts you actually need:

- **Scheme** — an allowlist (`https`, maybe `http`). `file:`, `gopher:`, `dict:` and `data:` are not web requests and must never be fetched.
- **Userinfo** — the `@` in `http://user@host/`. Legitimate preview links do not carry credentials, so reject it rather than trying to interpret it.
- **Host and port** — take them from the parser, not from a string split. Normalise the host to lowercase and reject a trailing dot, which can defeat suffix comparisons.
- **Parser disagreement** — `http://example.com\@evil.com/` is read as host `example.com` by a WHATWG parser and as `evil.com` by an RFC 3986 reader that treats everything before the last `@` as userinfo. Reject raw backslashes, spaces, control characters, percent encoding in the authority, and fragments before parsing. If two parsers in your stack disagree, reject the input.
- **Path and query** — build the outgoing request yourself from the validated scheme, host and port plus a server-owned path. Do not paste the caller's path into the next hop; that hands another component something it must parse again.

The parser often normalises tricks for you: `2130706433` and `127.1` both become `127.0.0.1`. That is a gift — let the canonical value reach the address check instead of trying to maintain a list of spellings.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureUrl.ts`](../examples/vulnerable/src/insecureUrl.ts) returns the caller's string verbatim as the fetch target, and `hostFromString` splits at `@` and reads `good.example` from `http://good.example@evil.example/`. Both mistakes answer "what did the caller type?" instead of "where will we connect?"

## 4. Secure Solution

[`examples/secure/src/urlBoundary.ts`](../examples/secure/src/urlBoundary.ts):

- `parseDestination` checks the scheme with an anchored regex, rejects ambiguous characters, then relies on `new URL()` for the canonical host and port.
- It throws on userinfo, non-default ports and odd host forms.
- `buildRequestUrl` reconstructs the request from the validated destination and a fixed path — the caller's query never reaches the next component.

## 5. Verification

[`examples/secure/tests/urlBoundary.test.ts`](../examples/secure/tests/urlBoundary.test.ts) proves bad schemes, userinfo, backslashes, percent-encoded hosts, trailing dots and extra ports are refused; it also shows decimal and shortened IPs becoming `127.0.0.1` so the next control can catch them. The vulnerable tests show the raw string and wrong host flowing through.

**Key takeaways:** parse once with a standard parser, reject parser-disagreement shapes, allowlist schemes and ports, discard caller paths. This boundary does not decide whether the host is *safe* — that is the address policy in [02 — Address policy](02-address-policy.md).

Diagram: [01 — URL boundary](../diagrams/01-url.md). Sources: [OWASP SSRF Prevention — URL](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html#url), [WSTG-INPV-19](https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/07-Input_Validation_Testing/19-Testing_for_Server-Side_Request_Forgery/).
