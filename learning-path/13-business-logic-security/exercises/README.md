# Exercises — Stage 13

Work from these starters. Do not open the solutions until you have tried each one. Reference answers with complete corrected code, tests, verification results, and limitations are in [solutions/learning-path/13-business-logic-security](../../../solutions/learning-path/13-business-logic-security/README.md).

For every exercise: write down the invariant first, then make the test attempt the forbidden action.

## Exercise 1 — Coupon and quantity abuse

You are given this checkout shape:

```ts
export interface CheckoutInput {
  productId: string;
  quantity: number;
  coupons?: string[];   // deliberately wrong: invites stacking
  userId: string;
}
```

Fix it so that:

- price and discount come from server-owned tables (`WELCOME` = 10% off, `SAVE5` = 500 cents off),
- at most one coupon applies, even if the caller sends several,
- a coupon can be used at most once per user,
- quantity is between 1 and 10.

Ask yourself: what stops Bob from sending `coupons: ["WELCOME", "SAVE5"]` and paying less than cost?

## Exercise 2 — Approval workflow

A document starts in `draft`, needs reviewer A then reviewer B, and then becomes `approved`. Implement:

```ts
type State = "draft" | "review_a" | "review_b" | "approved";
export function approve(
  doc: { state: State; authorId: string; firstReviewer?: string },
  approverId: string
): void;
```

Enforce: the author cannot approve their own document, the two reviewers must be different people, steps cannot be reordered or replayed, and `approved` is terminal.

## Exercise 3 — One-per-user bonus under concurrency

Implement a bonus claim that survives ten simultaneous requests for the same `userId:bonusType`:

```ts
export class BonusService {
  async claim(userId: string, bonusType: string): Promise<boolean> { /* ... */ }
}
```

Requirement: exactly one claim succeeds. Think about *when* you mark the key used relative to any `await`.

## Exercise 4 — Webhook keys with parameters

Extend Lab 4. A stored key must be bound to its original parameters, and a caller must be authorized before a cached result is returned. Implement:

```ts
export class IdempotentWebhook {
  handle(event: {
    id: string; tenantId: string; userId: string; amountCents: number;
  }): { status: string; outcome?: string };
}
```

Cover: duplicate with same key and same parameters returns the stored outcome; same key with different parameters is rejected; an unauthorized tenant is rejected even when its key exists; keys do not collide across tenants.

## Exercise 5 — Design exercise: invariants, tests, signals

For a booking-and-payment flow, fill in this table with at least six rows:

| Invariant (plain English) | Test that fails when it breaks | Monitoring signal |
|---|---|---|

Include: server-derived price, valid state transitions, capacity under concurrency, one-time payment callback, per-user quota, per-tenant quota, and any background-job entry point you can think of. Then answer: which of these controls would still be needed if you moved the service to three instances behind a load balancer?
