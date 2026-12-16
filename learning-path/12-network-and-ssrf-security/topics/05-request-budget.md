# 05 — Request budget and resource limits

## 1. The Problem

A preview endpoint lets a caller submit a URL. The response is a 10 GB stream, so memory fills. Another URL never finishes sending headers, and the worker holds the connection for minutes. A flaky dependency returns 500, and every caller's retry fires immediately with no backoff, turning a small outage into a storm. None of this is SSRF, but all of it is the same outbound integration.

## 2. The Concept

An outbound request spends four bounded resources:

- **Time** — a connect timeout and a total timeout. A stuck peer must not hold a worker forever.
- **Bytes** — cap the response body as it streams, not after buffering it. The cap applies to the decompressed size if the content is encoded.
- **Redirects** — each hop costs another connection; the budget is in [03 — Redirect validation](03-redirects.md).
- **Retries** — retry only transient statuses (`408`, `425`, `429`, `500`, `502`, `503`, `504`) on idempotent methods. Never retry a successful response or a deliberate `400`/`403`.
- **Backoff and jitter** — exponential delay with a random component stops many clients from retrying in lockstep. Cap the delay and the total attempt count.

Keep these in one budget object so adding a limit cannot silently leave another unbounded. On the inbound side, the same thinking means payload size limits and rate limiting — see [06 — Webhook receiver](06-webhooks.md).

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureBudget.ts`](../examples/vulnerable/src/insecureBudget.ts) sums every chunk without a ceiling and retries any failure immediately. The tests show a 3 MB "body" accepted and attempt 200 still retrying at zero delay.

## 4. Secure Solution

[`examples/secure/src/requestBudget.ts`](../examples/secure/src/requestBudget.ts):

- `withinLimits` checks elapsed time, bytes, retries and redirects in one call.
- `allowedChunk` refuses a read that would cross the byte cap before it happens.
- `retryAllowed` combines an idempotent method, a transient status and the remaining attempt budget.
- `backoffMs` takes an injected random unit so tests are deterministic; the delay grows exponentially, is capped, and jitters.

## 5. Verification

[`examples/secure/tests/requestBudget.test.ts`](../examples/secure/tests/requestBudget.test.ts) proves each budget dimension stops the request, an oversized chunk is refused, non-idempotent and non-transient retries are denied, and backoff stays bounded while still varying. The vulnerable tests show the missing limits.

**Key takeaways:** bound time, bytes, redirects and retries together; stream limits before buffering; jitter your retries. Stage 14 covers broader availability and failure-isolation patterns.

Diagram: [05 — Request budget](../diagrams/05-budget.md). Sources: [OWASP Denial of Service Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html), [Node.js Security Best Practices](https://nodejs.org/en/learn/getting-started/security-best-practices).
