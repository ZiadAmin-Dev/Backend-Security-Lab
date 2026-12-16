# Solutions — Stage 13

These are reference answers for [Stage 13 exercises](../../../learning-path/13-business-logic-security/exercises/README.md). Each one includes complete corrected code, tests that prove the fix, a verification result, and limitations. Read them only after attempting the exercise.

Run the whole suite from this folder:

```bash
npm install
npm test
npm run typecheck
```

| Exercise | Solution | What the tests prove |
|---|---|---|
| 1 — Coupon and quantity | [01-coupon-and-quantity/](01-coupon-and-quantity/) | Discounts come from server tables, one coupon only, one use per user, quantity bounded |
| 2 — Approval workflow | [02-approval-workflow/](02-approval-workflow/) | Author cannot self-approve, two distinct reviewers required, order enforced, terminal state held |
| 3 — One-per-user bonus | [03-bonus-claim/](03-bonus-claim/) | Exactly one of ten concurrent claims succeeds |
| 4 — Webhook keys | [04-webhook-fingerprint/](04-webhook-fingerprint/) | Duplicate returns cached outcome, parameter mismatch rejected, authorize before cache, tenant-scoped keys |
| 5 — Design exercise | [design-exercise.md](design-exercise.md) | Invariants mapped to tests, monitoring signals, and multi-instance enforcement |

## Verification result

Verified on 16 December 2026: `npm test` → 4 test files, 17 tests passed; `npm run typecheck` → clean. Toolchain: Vitest 5.1.2, TypeScript 5.9 strict mode with `noUncheckedIndexedAccess`, Node.js v24.15.0. Tests assert business rules by attempting the forbidden action, not by checking implementation details.

## Limitations across all solutions

- All state is in memory. It proves rule shape inside one process, not durability across instances or restarts.
- There is no real database, provider, or HTTP layer. The production patterns (unique constraints, `SELECT ... FOR UPDATE`, conditional updates, provider idempotency windows, reconciliation) are described in the solution comments and the [stage topics](../../../learning-path/13-business-logic-security/topics/).
- No solution models time-based expiry of partial workflows or partial states; that is a deliberate scope boundary for this stage.
- Passing tests are evidence about the cases tested, not proof that the feature is free of business logic flaws.
