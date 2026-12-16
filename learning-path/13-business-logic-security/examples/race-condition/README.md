# Lab 3 — Race condition on the last seat

**Invariant:** the number of successful reservations never exceeds available seats, even when requests arrive together.

| Version | What to look at |
|---|---|
| `vulnerable/src/reservation.ts` | `readSeats()` and `writeSeats(value)` are two awaited operations with a window between them. |
| `secure/src/store.ts` | `tryReserve()` checks and decrements in one synchronous step. |

Run from the stage root: `npm test examples/race-condition`.

The vulnerable store adds a 5 ms delay to make the race reproducible; remove it and the bug is still there, just harder to catch. The secure tests prove that exactly `capacity` requests succeed.

**Production pattern.** Inside one Node.js process, a synchronous check-and-decrement is atomic. Across instances, use a conditional update and check the affected row count:

```sql
UPDATE seats SET remaining = remaining - 1
 WHERE event_id = $1 AND remaining > 0;
```

For a read-modify-write that needs the old value, use `BEGIN; SELECT ... FOR UPDATE; ...; COMMIT;`. A process-local lock does not protect a second server instance.

**Reset:** no persistent state; nothing to clean up.

**Limits:** this proves behavior in one process only. It says nothing about deadlocks, isolation levels, or an external payment provider. Those need database constraints, transactions, and provider idempotency — not a faster in-memory lock.
