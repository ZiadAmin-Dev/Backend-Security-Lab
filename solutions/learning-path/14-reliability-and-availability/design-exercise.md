# Reference answer — Exercise 5 (fail-open or fail-closed?)

One defensible classification. Your reasoning can differ; what matters is naming the asset you are protecting.

| Failure | Choice | Justification |
|---|---|---|
| Authorization service unreachable on a delete-order request | **Fail closed** | You cannot prove the caller may delete the order, so deny. A wrong denial is recoverable; a wrong deletion is not. |
| Recommendation service down on a product page | **Fail open** | Recommendations are nonessential and have no authority. Return an empty list or skip the section; the core page still works. |
| Validation library throws while checking a coupon code | **Fail closed** | Do not apply a discount you could not validate. Treat it as a rejected coupon and a logged error. |
| Pricing database unavailable during checkout | **Fail closed** | You cannot derive a trustworthy price. Stop checkout rather than charging an unknown amount. |
| Background job cannot reach the mail provider for "order shipped" | **Fail open with retry** | The order is already committed. Do not roll back a real shipment; retry with backoff and alert if the queue builds up. |
| Feature-flag service times out for a new checkout UI | **Fail closed to the known-safe default** | Use the stable UI you have tested, not an unknown variant. The "safe" answer is the existing behavior. |

## Rule of thumb

Ask: **if this decision is wrong, does it grant access, authority, money, or an unearned benefit?** If yes, fail closed. If the worst outcome is a missing convenience and you can name the reduced behavior, fail open and document it.

Two extra constraints:

- Document the degraded behavior in the requirement, not in a comment. A fail-open path that nobody knows about becomes a hidden feature.
- Emit an observable signal whenever you take the degraded path. A silent fail-open can hide an outage for weeks.

## Limitations

This is a reasoning exercise, not a reference implementation. Real systems may need a third option — serve stale cached data with a visible warning — and that option still needs an expiry and an owner. The classification depends on the business, not on the technology.
