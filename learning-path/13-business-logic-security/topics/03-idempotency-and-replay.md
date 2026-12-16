# 03 — Idempotency and Replay

## 1. The problem

A payment provider sends the same `payment.succeeded` webhook twice — once because of a retry, once because your server answered slowly. Your handler charges the customer's loyalty card both times. The customer got one product and lost two credits.

Nothing was forged. Both deliveries were legitimate. Your endpoint was not **idempotent**: applying it twice produced a different result from applying it once.

The reverse case hurts too. An attacker captures a valid request — a coupon claim, a password-reset confirmation, a signed transfer instruction — and sends it again. If the server has no memory of having handled it, the valid request becomes a replay attack.

## 2. The concept

An operation is idempotent when repeating it has the same effect as performing it once. `GET` is naturally idempotent. `POST /payments` is not, unless you design it to be.

Two tools do most of the work:

- **Idempotency keys** — a caller-supplied identifier for one logical operation. The server records the key and the result. A retry with the same key returns the stored result instead of performing the action again.
- **Replay protection** — a server-side marker that a one-time operation has already been consumed. A credential, coupon, or workflow step is accepted exactly once.

They are related but not identical. An idempotency key is about *safe retries* of the same logical action. Replay protection is about *refusing a second use* of a one-time credential. Both require server-side state shared by every instance that can accept the request.

### What a key must be bound to

A key alone is not enough. If any caller can use any key, Alice can reuse Bob's key and receive Bob's cached result. Bind the stored record to:

- the authenticated caller (tenant and user),
- the operation or endpoint,
- the original request parameters.

Reuse with different parameters must be rejected, not silently answered from cache. Possession of a key is not authorization: authorize the request first, *then* look up the cached result. OWASP's [Business Logic Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Business_Logic_Security_Cheat_Sheet.html) states this explicitly, and the [AWS Builders' Library article on idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) describes caller-scoped identifiers, atomic processing, and parameter-mismatch checks.

### Processing state and unknown outcomes

A naive handler checks `seen.has(key)`, calls the provider, then adds the key. If two requests arrive before the first finishes, both pass the check. Add the key (or mark it `processing`) **before** the external call, in one atomic step.

Then there is the hard case: the provider charged the card but your server crashed before saving the result. The retry finds a `processing` key with no outcome. A local transaction cannot fix this — the external side effect and your database write are not in the same transaction. You need a defined retry window and, after it expires, a reconciliation step that asks the provider what actually happened. [Stripe's idempotent request documentation](https://docs.stripe.com/api/idempotent_requests) describes provider-side retention limits: changed parameters can be rejected and a key may be treated as new after the stored record expires. Read the provider's rules and align your retry window with them.

### Exactly-once claims

An idempotency key gives "effectively once for retries of this logical operation within the stored window." It does not give a mathematical exactly-once guarantee across arbitrary failures. Be precise about what your design achieves and where reconciliation begins.

## 3. Vulnerable code

```ts
// vulnerable — every delivery becomes a new charge
export function handleWebhook(event: { id: string; amountCents: number }): string {
  charge(event.amountCents);
  return "ok";
}
```

Two deliveries of `event.id = "evt_123"` produce two charges. There is no memory of the first.

The same omission enables replay of one-time benefits:

```ts
export function claimBonus(userId: string, coupon: string): void {
  if (coupon === "WELCOME") credit(userId, 500); // claim it again, get 500 again
}
```

**Impact.** Duplicate charges, drained loyalty balances, repeated coupon redemptions, referral abuse, and a corrupted audit trail where one business action appears many times.

## 4. Secure solution

For the local lab, deduplication is a synchronous check-and-set inside one process:

```ts
export class WebhookProcessor {
  private readonly seen = new Set<string>();
  private readonly results = new Map<string, string>();

  handle(event: { id: string; amountCents: number }): {
    status: "processed" | "duplicate";
  } {
    // No await between check and add. Both requests cannot mark the same key.
    if (this.seen.has(event.id)) return { status: "duplicate" };
    this.seen.add(event.id);
    const result = `charged-${event.amountCents}`;
    this.results.set(event.id, result);
    return { status: "processed" };
  }
}
```

In a real service, replace the in-memory `Set` with a durable table and a `UNIQUE (tenant_id, operation, idempotency_key)` constraint. Insert the key with a `processing` status in the same transaction that starts the work; let the database reject duplicates. Store a parameter fingerprint (for example, a hash of the canonical request body) and reject a reused key whose fingerprint differs.

Quotas bound the value even when keys are valid:

```ts
export class Quota {
  private readonly counts = new Map<string, number>();

  constructor(private readonly limit: number) {}

  // The bucket key includes tenant and user, so one tenant cannot use
  // another tenant's allowance.
  checkAndConsume(bucket: string): boolean {
    const current = this.counts.get(bucket) ?? 0;
    if (current >= this.limit) return false;
    this.counts.set(bucket, current + 1);
    return true;
  }
}
```

A generic edge rate limit of "100 requests per minute" is not enough when each request is worth money: a patient attacker stays under the limit all day. Cap per action, per account, and per source, then alert on abnormal rates.

## 5. Verification

The [replay and idempotency lab](../examples/replay-idempotency/README.md) delivers the same event twice to both versions. The vulnerable version reports two charges; the secure version processes once and marks the second delivery duplicate. It also checks that a tenant-user bucket stops at its quota while a different user keeps their own allowance.

```bash
npm install
npm test
```

The tests prove that duplicate detection and quota buckets work in memory. They do not prove that a `UNIQUE` constraint, a provider's idempotency window, or a reconciliation job works. Those are production concerns that the topic text and [references.md](../references.md) describe.

### Key takeaways

- An endpoint is idempotent only if repeating it has the same effect as doing it once.
- Bind keys to caller, operation, and parameters; authorize before returning a cached result.
- Mark the key before the external call, atomically, or concurrent retries both pass the check.
- A local transaction cannot make an external side effect exactly-once; define a retry window and reconcile.
- Pair idempotency with per-action, per-account, and per-source quotas.

### References

- [OWASP Business Logic Security Cheat Sheet — Use Idempotency Keys for External Actions](https://cheatsheetseries.owasp.org/cheatsheets/Business_Logic_Security_Cheat_Sheet.html).
- [AWS Builders' Library — Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/).
- [Stripe API — Idempotent requests](https://docs.stripe.com/api/idempotent_requests).
- [OWASP Transaction Authorization Cheat Sheet, §1.5 and §2.10](https://cheatsheetseries.owasp.org/cheatsheets/Transaction_Authorization_Cheat_Sheet.html) — accept each authorization credential once.
