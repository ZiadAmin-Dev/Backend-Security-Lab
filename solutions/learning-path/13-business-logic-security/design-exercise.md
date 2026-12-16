# Reference answer — Exercise 5 (design exercise)

One possible mapping for a booking-and-payment flow. Your wording can differ; what matters is that every invariant names an enforcing component and a signal that would reveal a break.

| Invariant (plain English) | Test that fails when it breaks | Monitoring signal |
|---|---|---|
| The amount charged equals the catalog price times quantity, minus only server-approved discounts. | Send `unitPrice` and `total` fields; assert the charge ignores them. | Distribution of discount percentage per order; orders far below catalog value. |
| A booking reaches `confirmed` only from `payment_authorized`. | Call the confirm endpoint from `draft`; assert rejection. | Count of confirm calls whose preceding state was not `payment_authorized`. |
| Successful reservations never exceed capacity. | Fire two reservations at one remaining seat; assert exactly one success. | Reservations succeeded minus seats released; negative remaining count. |
| A payment callback is applied once per event key. | Deliver the same event twice; assert one charge. | Callback key reuse count; provider retries above expected rate. |
| A coupon is redeemed at most once per user. | Redeem the same code twice; assert the second fails. | Redemptions per user per hour; one coupon redeemed from many IPs. |
| A user cannot exceed their monthly booking quota. | Make N+1 bookings; assert the last is refused. | Bookings per user per day; bursts from one account. |
| A tenant cannot use another tenant's quota. | Repeat with the same user id under two tenants; assert separate buckets. | Cross-tenant key collisions; quota consumption anomalies per tenant. |
| A background job cannot move a booking to `confirmed` without payment state. | Trigger the job on a draft booking; assert it exits without transition. | State transitions whose actor is a job rather than a user, grouped by from/to state. |

## What changes with three instances behind a load balancer

The invariant list does not change. The enforcement point does:

- In-memory sets, maps, and process-local locks stop being sufficient. Dedup keys, quotas, and seat counts must live in shared storage with atomic operations — a `UNIQUE` constraint, `UPDATE ... WHERE remaining > 0`, or an atomic Redis increment.
- The workflow state must be persisted and read on every request; a "current step" held in one process's memory breaks when the next request lands elsewhere.
- Idempotency records must be durably written before the external call, and a crash after the call needs reconciliation against the provider, because a local transaction cannot make the remote charge atomic.
- Rate-limit counters need a shared store too, or each instance will allow its own full allowance.
- Tests should include concurrent requests aimed at all instances, but they still cannot prove distributed correctness. Database constraints and provider guarantees are the real safety net.

## Limitations of this answer

The table is a starting point, not a complete threat model. Signal thresholds need baseline data, and a signal without an owner who investigates it is noise. The solution code in this folder is deliberately small and in-memory; it proves rule shape, not production durability.
