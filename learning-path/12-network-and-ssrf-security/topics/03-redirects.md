# 03 — Redirect validation

## 1. The Problem

The first URL passes every check: `https://preview.example/summary`. The server follows `Location: http://169.254.169.254/latest/meta-data/iam/security-credentials/` and returns the body. The validation ran once; the redirect was a new request to a new destination that nobody checked. A redirect loop can also keep the worker busy indefinitely.

## 2. The Concept

A 3xx response is not the end of the request — it is the start of another one:

- **Revalidate every hop.** Scheme, host, port, resolved address and egress policy all run again on each `Location`.
- **Handle scheme downgrade.** A redirect from `https` to `http` removes TLS protection. Refuse it unless the application explicitly accepts that risk.
- **Disable automatic following** in the HTTP client and walk the chain yourself. That gives you one place to enforce checks instead of trusting a library's default.
- **Bound the hops.** Three is a common budget. A loop is an availability problem as well as a security one.
- **Stop on malformed chains** — a 3xx with no `Location`, an empty `Location`, or a relative `Location` you cannot resolve against a known base.
- **Re-resolve and re-pin per hop.** Each hop has its own DNS answer. The pin from hop one says nothing about hop two.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureRedirect.ts`](../examples/vulnerable/src/insecureRedirect.ts) calls `validateFirstUrl` once, then assigns each `Location` to `current` with no further checks and no hop limit. The tests follow a trusted URL to the metadata endpoint and through 50 redirect hops.

## 4. Secure Solution

[`examples/secure/src/redirects.ts`](../examples/secure/src/redirects.ts):

- `safeRedirectChain` loops over responses, ends on any non-3xx or missing `Location`, and refuses once the hop budget is spent.
- A `ValidateHop` callback re-runs the full URL, address and egress checks for each target; returning `null` stops the chain.
- A scheme downgrade is rejected explicitly, and each hop carries its own `Resolution` so re-pinning happens at the right time.

## 5. Verification

[`examples/secure/tests/redirects.test.ts`](../examples/secure/tests/redirects.test.ts) proves a valid chain passes, a metadata hop and a `file:` hop fail validation, an https→http downgrade is refused, and a long chain exhausts the budget. The vulnerable tests show the unchecked chain reaching its final target.

**Key takeaways:** a redirect is a new destination; validate and pin every hop; cap hop count; reject downgrade. The full revalidation helper lives in [04 — Egress policy](04-egress-policy.md).

Diagram: [03 — Redirects](../diagrams/03-redirects.md). Sources: [OWASP SSRF Prevention — disable redirection](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html#application-layer), [MDN HTTP redirects](https://developer.mozilla.org/en-US/docs/Web/HTTP/Redirections).
