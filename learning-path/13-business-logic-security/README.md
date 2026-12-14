# Stage 13 — Business Logic Security and Abuse Prevention

**Status:** Planned — no lessons are implemented yet.

## 1. Stage Overview

This stage teaches attacks that misuse valid features and workflows rather than parser flaws. It matters because a technically correct API can still violate business invariants. The stage relates to pricing, coupons, inventory, bookings, payments, replays, and abuse limits. After completing it, the learner can reason about invariants, state transitions, idempotency, and concurrency.

## 2. Prerequisites

- [Stage 06](../06-authorization/README.md) — access control on actions.
- [Stage 09](../09-rest-api-security/README.md) — resource limits.
- [Stage 10](../10-database-security/README.md) — transactions and locks.
- Basic transaction concepts are introduced where needed.

## 3. Learning Objectives

- Identify business invariants and abuse cases in a workflow.
- Explain price, quantity, coupon, and payment manipulation from client-supplied values.
- Detect workflow bypass and invalid state transitions.
- Explain TOCTOU, race conditions, overselling, and double spending.
- Implement atomic state transitions with transactions or locks and verify concurrent behavior.
- Apply idempotency keys, replay protection, and duplicate-operation detection.
- Design quotas, rate limits, fraud signals, and abuse monitoring.
- Test that invariants hold under concurrent local requests.

## 4. Topics and Subtopics

**Logic vulnerabilities.** Trusting client prices, coupon reuse, referral abuse, workflow bypass, and missing state validation. Root cause is an assumption that the client will follow the intended sequence or supply honest values.

**Concurrency and consistency.** Check-then-update is not atomic. Two valid requests can both pass a check and violate capacity. Locks, transactional updates, conditional writes, and atomic counters reduce the window. Distributed idempotency has practical limits.

**Abuse and availability.** Replay, duplicate operations, resource exhaustion, per-user and per-tenant quotas, fraud signals, and monitoring. Rate limiting is necessary but not sufficient when a flow is valuable per request.

## 5. Practical Backend Context

Use local booking, ordering, and payment simulators with a mocked payment provider and synthetic inventory. Use a disposable database. Demonstrate concurrent requests with a local test harness.

## 6. Practical Labs and Implementation Plan

- **Lab 1 — Price manipulation:** client-supplied total versus server-derived price from a catalog.
- **Lab 2 — Workflow bypass:** skip steps in booking or payment and enforce valid state transitions.
- **Lab 3 — Race condition:** two requests reserve the last seat; fix with atomic update or locking and retest.
- **Lab 4 — Replay and idempotency:** duplicate webhook/callback, idempotency keys, and quota enforcement.
- **Design exercise:** list invariants and map each to a test and a monitoring signal.

## 7. Testing and Verification

Write sequential and concurrent tests that assert invariants, not just response codes. Verify duplicate operations are detected, prices come from trusted data, and quotas hold per user and tenant. Explain what local concurrency tests can and cannot prove about distributed systems.

## 8. Common Mistakes and Misconceptions

- Trusting prices or discounts from the client.
- Checking availability and updating it in separate non-atomic steps.
- Assuming a single-process lock protects multiple instances.
- Treating idempotency as only a deduplication detail.
- Using generic rate limits for a flow with per-request business value.
- Ignoring background jobs that can bypass the workflow.

## 9. References

- [OWASP Business Logic Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Business_Logic_Security_Cheat_Sheet.html) — logic abuse guidance.
- [OWASP API Security Top 10:2023 API6](https://owasp.org/API-Security/editions/2023/en/0x11-t10/) — sensitive business flows.
- [PostgreSQL documentation](https://www.postgresql.org/docs/) — transactions and locking.

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 13](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-13--business-logic-security-and-abuse-prevention)
- [Progress](../../docs/progress/progress.md)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
