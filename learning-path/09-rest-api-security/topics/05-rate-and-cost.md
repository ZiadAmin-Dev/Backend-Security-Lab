# 05 — Rate limits and cost ceilings

## 1. The Problem

A password-reset API calls a paid SMS provider at $0.05 per message. A script sends tens of thousands of requests and the bill reaches thousands of dollars in minutes. Elsewhere one client exhausts a global request counter and everyone else is blocked. Neither was a "security feature" anyone thought to test.

## 2. The Concept

Rate limiting answers "how often and how much?" — not just "how many HTTP requests?":

- **Per-client** state stops one caller starving everyone. Derive the key from an authenticated identity where possible, not a spoofable forwarded header.
- **Token bucket** allows a short burst and refills over time. A fixed counter with no time window never recovers.
- **Cost** must reflect the work. A batched GraphQL operation or an expensive sort costs more than one cheap read.
- **Operation limits** matter for sensitive actions: OTP checks, password recovery and paid integrations deserve tighter budgets than ordinary reads.
- **Spending caps** on third-party providers turn an unbounded bill into a bounded one. Billing alerts are a fallback, not the control.
- `429 Too Many Requests` with a `Retry-After` value tells a well-behaved client when to return.

A gateway counter is a useful outer layer, but it cannot see the cost of one request. Application-level limits are required.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureRateLimit.ts`](../examples/vulnerable/src/insecureRateLimit.ts) uses one global counter, never refills, charges every operation the same and has no budget for paid calls.

## 4. Secure Solution

[`examples/secure/src/rateLimits.ts`](../examples/secure/src/rateLimits.ts):

- `createTokenBucket` refills from elapsed time passed in by the caller and supports a per-call `cost`.
- `createRateLimiter` keeps a separate bucket per (class, client) pair and refuses unknown classes.
- `withinSpendingCap` checks a paid integration's budget before the upstream call.

Tests inject the clock, so refill is proven without waiting.

## 5. Verification

[`examples/secure/tests/rateLimits.test.ts`](../examples/secure/tests/rateLimits.test.ts) proves burst, refill, cost charging, per-client isolation and spending caps. The vulnerable tests show one client blocking another and an unlimited bill.

**Key takeaways:** per-client buckets; refill over time; charge for work; cap spending before calling a paid service. Stage 14 covers timeouts and resource exhaustion more broadly; Stage 19 covers shared limits across replicas.

Diagram: [05 — Rate limits](../diagrams/05-rate.md). Sources: [OWASP API4:2023](https://owasp.org/API-Security/editions/2023/en/0xa4-unrestricted-resource-consumption/), [OWASP GraphQL Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/GraphQL_Cheat_Sheet.html).
