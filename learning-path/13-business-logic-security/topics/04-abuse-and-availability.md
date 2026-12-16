# 04 — Abuse and Availability

## 1. The problem

A booking API lets anyone reserve a seat for free and cancel without a penalty. A script reserves every seat on a popular flight, waits, cancels them all, and buys one ticket after the airline discounts the route. No endpoint was bypassed; every request was valid. The loss is business-level, not technical.

The same pattern appears when a script hammers a password-reset endpoint, sends millions of "refer a friend" emails, or forces expensive report generation on demand. Each request is cheap to send and costly to serve.

## 2. The concept

Abuse controls answer a different question from access control. Access control asks "is this caller allowed?" Abuse control asks "is this caller allowed to do it *this many times, this fast, from this source*?" OWASP calls this [API6:2023 — Unrestricted Access to Sensitive Business Flows](https://owasp.org/API-Security/editions/2023/en/0xa6-unrestricted-access-to-sensitive-business-flows/): exposing a business flow without compensating for how the business is harmed when it is used excessively or automatically.

Three layers work together:

1. **Rate limits** slow automated use. They are measured per user, per IP, per device, and per endpoint. A global limit at the edge is too coarse: the signup-bonus endpoint and the checkout endpoint have different value profiles.
2. **Quotas** cap total value, not just speed. "Three referrals per account per month" still holds after an attacker spreads requests over hours. Prefer per-action caps, per-account caps, and per-source caps together.
3. **Fraud signals and monitoring** catch what limits miss. Signals include device or payment-method fingerprints, time between steps that no human would meet, signups from one source, and bursts of promo redemptions. Log the user, target, action, outcome, computed price, coupon, new state, and request context for value-dispensing operations. Alert on rates, then close the loop: every detection should produce a stronger prevention rule.

Resource exhaustion is the availability side. An endpoint that sends email, makes outbound calls, or runs an expensive query can be turned into a denial-of-service or spam vector. Bound concurrency, set timeouts, cap request size and depth, and isolate failures so one expensive feature cannot starve the rest of the service. Those mechanics are the main subject of [Stage 14](../../14-reliability-and-availability/README.md); here the point is that business value per request makes a plain rate limit insufficient.

### Asymmetric consequences

Make valuable actions slightly more expensive for an abuser than for a normal user. A short wait, a CAPTCHA, or phone verification adds friction to scripted mass use while a legitimate user clicks once and moves on. Treat signup, referrals, coupons, password reset, and free trials as abuse magnets by default.

## 3. Vulnerable code

```ts
// vulnerable — no per-user or per-tenant cap, no per-feature limit
export function redeemPromo(
  userId: string,
  tenantId: string,
  code: string,
  ledger: Map<string, number>
): number {
  const key = `${userId}`;
  const current = ledger.get(key) ?? 0;
  ledger.set(key, current + 100); // grants 100 credits every call
  return current + 100;
}
```

Two problems hide in five lines. There is no cap, so one user can call it forever. And the ledger key ignores `tenantId`, so a user can spend the same allowance in two tenants — a cross-tenant quota leak.

**Impact.** Inflation of an internal economy, free services, spam sent in your platform's name, and cost spikes from expensive endpoints. OWASP notes that technical impact may be moderate while business impact is specific and can be severe.

## 4. Secure solution

Use a quota keyed by every dimension that must stay separate, and apply it before dispensing value:

```ts
export class Quota {
  private readonly counts = new Map<string, number>();

  constructor(private readonly limit: number) {}

  checkAndConsume(bucket: string): boolean {
    const current = this.counts.get(bucket) ?? 0;
    if (current >= this.limit) return false;
    this.counts.set(bucket, current + 1);
    return true;
  }
}

export function redeemPromo(
  userId: string,
  tenantId: string,
  ledger: Map<string, number>,
  quota: Quota
): { ok: true; balance: number } | { ok: false; reason: string } {
  const bucket = `${tenantId}:${userId}`;
  if (!quota.checkAndConsume(bucket)) return { ok: false, reason: "quota exceeded" };

  const balance = (ledger.get(bucket) ?? 0) + 100;
  ledger.set(bucket, balance);
  return { ok: true, balance };
}
```

Now a tenant-user bucket stops at the limit, another user keeps their own bucket, and another tenant's identical user ID does not share the first tenant's allowance. In production the quota counter must live in shared storage (for example, Redis with an atomic increment and expiry, or a database row) so it holds across instances.

Log the decision without leaking secrets:

```ts
// Log tenant, user, code, outcome, and computed value — never tokens or passwords.
logger.info({ tenantId, userId, code, outcome, grantedCents: 100 });
```

## 5. Verification

The [replay and idempotency lab](../examples/replay-idempotency/README.md) exercises the per-user and per-tenant buckets with a small quota. The [design exercise](../exercises/README.md) asks you to extend the same thinking to a full booking-and-payment flow and name a monitoring signal for each invariant.

```bash
npm install
npm test
```

These local tests prove the bucketing logic. They do not prove that a distributed rate limiter, device fingerprinting, or an alert rule works in production. Treat monitoring as a feedback loop: a signal that never leads to a tighter control will keep producing the same incident.

### Key takeaways

- Rate limits slow abuse; quotas cap total value. You usually need both.
- Limit per feature, not only at the edge; each sensitive flow has its own risk.
- Key quotas by tenant and user so allowances cannot leak across boundaries.
- Log value-dispensing decisions with enough context to reconstruct abuse, without secrets.
- Alert on rates and non-human patterns, then strengthen the prevention rule.

### References

- [OWASP API Security Top 10:2023 — API6:2023 Unrestricted Access to Sensitive Business Flows](https://owasp.org/API-Security/editions/2023/en/0xa6-unrestricted-access-to-sensitive-business-flows/).
- [OWASP Business Logic Security Cheat Sheet — Protect Abuse-friendly Features and Observability](https://cheatsheetseries.owasp.org/cheatsheets/Business_Logic_Security_Cheat_Sheet.html).
- [OWASP Automated Threats to Web Applications](https://owasp.org/www-project-automated-threats-to-web-applications/).
