# Stage 13 — Business Logic Security and Abuse Prevention

**Status:** Published — four topic notes, four labs, exercises with full solutions, and verified tests. Learner completion is not recorded.

> **Lab safety — read first.** Every example here is intentionally flawed in its `vulnerable/` folder and runs locally only. Use synthetic data, dummy credentials, and a mocked payment provider. Never expose these examples to a public network, never point them at real accounts, and never run the abuse tests against a system you do not own. Reset instructions are in each example README. The `secure/` folders teach the mitigation; they are not production-ready code.

## 1. Why this stage exists

A technically correct API can still break the business. If the server accepts a price from the client, trusts that a user will follow the steps in order, or checks stock and then writes stock in two separate operations, every input can be perfectly formatted while the outcome is wrong. Business logic flaws are not parser bugs: the code does what it was told, but what it was told does not match what the business needs.

This stage studies attacks that misuse *valid* features and workflows. The goal is not to memorize a payload list. It is to learn to ask: **what must always be true here, and what code actually enforces it?**

Both a vulnerable and a secure version exist for every lab. You need the weak version to see the failure with your own test, and the secure version to understand which specific change closes it. Neither version is a drop-in production component.

## 2. Learning objectives

- Identify business invariants and abuse cases in a workflow.
- Explain price, quantity, coupon, and payment manipulation from client-supplied values.
- Detect workflow bypass and invalid state transitions.
- Explain TOCTOU, race conditions, overselling, and double spending.
- Implement atomic state transitions with transactions or locks and verify concurrent behavior.
- Apply idempotency keys, replay protection, and duplicate-operation detection.
- Design quotas, rate limits, fraud signals, and abuse monitoring.
- Test that invariants hold under concurrent local requests.

## 3. Prerequisites

- [Stage 06 — Authorization](../06-authorization/README.md) — access control on actions and objects.
- [Stage 09 — REST API Security](../09-rest-api-security/README.md) — resource limits and pagination.
- [Stage 10 — Database Security](../10-database-security/README.md) — transactions, locks, and isolation.
- Basic transaction concepts are introduced where this stage needs them.

## 4. Stage-level mental model

Four habits cover most of the stage:

1. **Derive security-relevant values on the server.** Prices, discounts, identity, ownership, and role come from trusted server-side data. Client values are input, never truth.
2. **Model the workflow as a state machine.** Store the current state on the server, allow only valid transitions, and reject replays of completed steps.
3. **Make check-then-act atomic.** A `read`, a decision, and a `write` must be one operation at the storage layer (transaction, row lock, or conditional update). If two requests can race, assume they will.
4. **Bound the value, not just the request rate.** Per-user and per-tenant quotas, per-feature limits, idempotency keys, and monitoring signals protect flows where each request has business value.

An **invariant** is a plain-English statement that must always hold, such as "a coupon is redeemed at most once per user" or "successful reservations never exceed capacity." Write it down, name the code that enforces it, and write a test that fails when it breaks.

## 5. Vulnerable vs. secure — stage comparison

| Concern | Vulnerable assumption | Secure decision | What the test proves |
|---|---|---|---|
| Price | Client sends `unitPrice` and `total`; server trusts them | Server looks up price in its own catalog and ignores extra fields | Total is derived from the catalog even when the client sends `0.01` |
| Workflow | UI enforces step order; endpoints are independent | Server-side state machine validates every transition | `draft → confirmed` and replay of `confirmed` are rejected |
| Stock | Check availability, then write the new value | One atomic conditional decrement; check affected count | With 1 seat and 2 concurrent requests, exactly 1 succeeds |
| Webhooks | Handle every callback once per delivery | Idempotency key deduplicates; quota limits value per user and tenant | Duplicate event is ignored; per-user and per-tenant caps hold |

## 6. Topics

Depth lives in one file per topic. Each topic follows the same path: the problem, the concept, vulnerable code, secure solution, and verification.

1. [Business logic and invariants](topics/01-business-logic-and-invariants.md) — workflow bypass, state transitions, client-supplied prices and quantities, coupon and referral abuse.
2. [Concurrency and consistency](topics/02-concurrency-and-consistency.md) — TOCTOU, race conditions, overselling, double spending, atomic transitions, locks, and the limits of a single-process lock.
3. [Idempotency and replay](topics/03-idempotency-and-replay.md) — duplicate operations, idempotency keys, callback replay, and why a key is not authorization.
4. [Abuse and availability](topics/04-abuse-and-availability.md) — resource exhaustion, per-feature rate limits, quotas, fraud signals, and abuse monitoring.

## 7. Labs

Each lab is a focused TypeScript project with `vulnerable/` and `secure/` code and Vitest tests. Run them from the stage root after `npm install`.

| Lab | Folder | Invariant under test |
|---|---|---|
| 1 — Price manipulation | [examples/price-manipulation/](examples/price-manipulation/README.md) | Total comes from the server catalog, never from the request |
| 2 — Workflow bypass | [examples/workflow-bypass/](examples/workflow-bypass/README.md) | Only valid state transitions are allowed; terminal steps cannot be replayed |
| 3 — Race condition | [examples/race-condition/](examples/race-condition/README.md) | Successful reservations never exceed capacity under concurrent requests |
| 4 — Replay and idempotency | [examples/replay-idempotency/](examples/replay-idempotency/README.md) | A callback is applied once; quotas hold per user and per tenant |

## 8. Testing and verification

Run `npm test` from the stage root. The tests assert invariants, not just status codes:

- The vulnerable tests **demonstrate** the failure. They pass when the bug is present; that is intentional and clearly labeled.
- The secure tests **enforce** the invariant. They fail if the fix is removed.
- The concurrency test uses an artificial delay to widen the check-then-act window so the race is deterministic in a local harness.

A local single-process test can prove that an atomic operation works inside one Node.js process. It **cannot** prove that a distributed deployment is safe: multiple instances, a network hop, or an external payment provider need database constraints, transactions, or provider idempotency. [Section 3](topics/02-concurrency-and-consistency.md) explains that boundary.

## 9. Common mistakes

- Trusting prices, discounts, or role fields from the client because the UI hides them.
- Checking availability and updating it in two separate steps.
- Assuming a JavaScript lock or in-memory flag protects multiple server instances.
- Treating idempotency as a deduplication detail instead of a correctness and abuse control.
- Using a single generic rate limit for a flow where every request dispenses value.
- Forgetting background jobs and webhook handlers that bypass the user-facing workflow.

## 10. Design exercise

[exercises/README.md](exercises/README.md) asks you to list invariants for a booking-and-payment flow and map each one to a test and a monitoring signal. Reference answers with complete code, tests, verification results, and limitations live in `solutions/learning-path/13-business-logic-security/`.

## 11. References

See [references.md](references.md) for verified sources and [diagrams/README.md](diagrams/README.md) for the indexed flow diagrams.

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 13](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-13--business-logic-security-and-abuse-prevention)
- [Progress](../../docs/progress/progress.md)
- [Solutions](../../solutions/learning-path/13-business-logic-security/README.md)
