# 02 — Concurrency and Consistency

## 1. The problem

There is one seat left. Two requests arrive at nearly the same time. Both read `seats = 1`, both decide the seat is available, and both write `seats = 0`. Each response says "booked." You sold one seat twice.

The code looked reasonable:

```ts
const available = await store.readSeats();
if (available <= 0) return false;
await store.writeSeats(available - 1);
return true;
```

The bug is not a missing check. The check is there. The bug is that the check and the write are separate operations with a gap between them. That gap is a **time-of-check to time-of-use (TOCTOU)** window. OWASP and CWE track this as [CWE-367](https://cwe.mitre.org/data/definitions/367.html).

## 2. The concept

A critical section is any operation shaped like "read a value, make a decision, then write a value." Common examples:

- Check balance, then debit.
- Check that a coupon is unused, then mark it used.
- Check that a user has fewer than N rewards, then grant one.
- Check that a slot is free, then book it.

If two requests can enter the same critical section, assume they will. "The window is only microseconds" is not a defense: concurrent request tools send dozens of requests that land effectively together, and HTTP/2 multiplexing makes them arrive at the same moment.

An **atomic** operation is one whose check and change are indivisible from the perspective of other requests. There are three common ways to get one:

| Pattern | Where it fits | What it looks like |
|---|---|---|
| Conditional update | A single counter or flag | `UPDATE seats SET seats = seats - 1 WHERE seats > 0`, then check affected rows |
| Row lock | Read-modify-write on one row | `BEGIN; SELECT ... FOR UPDATE; ...; COMMIT;` |
| Serializable transaction | Consistency across several rows | `SET TRANSACTION ISOLATION LEVEL SERIALIZABLE` with retry on conflict |

The conditional update is usually the simplest and fastest. The write itself carries the predicate, so no other transaction can slip between deciding and changing. If zero rows were affected, the condition did not hold and the caller gets an error.

### Why a process-local lock is not enough

In a single Node.js process, a synchronous check-and-decrement is atomic because JavaScript does not yield between the two statements. That is useful for a lab and for a single-instance service. It is **not** a general solution:

- A second server instance has its own memory and its own lock.
- An `await` between check and write yields the event loop, so a "lock" that is held across an `await` can be entered by another request.
- An external side effect (a payment charge) cannot be made atomic with a local database write.

The durable fix lives in the storage layer, where all instances share the same state. The [PostgreSQL explicit locking documentation](https://www.postgresql.org/docs/current/explicit-locking.html) describes `FOR UPDATE` row locks: other transactions that try to update or lock the same row block until the lock holder commits. It also warns that explicit locking can produce deadlocks, so applications should acquire locks on multiple objects in a consistent order and retry transactions aborted by deadlock detection.

### Double spending and exactly-once limits

Two concurrent debits from the same balance are the financial version of overselling. A conditional update (`UPDATE accounts SET balance = balance - amount WHERE balance >= amount`) prevents the balance from going negative, but it does not by itself guarantee that an external transfer happened exactly once. A local transaction cannot make a remote side effect atomic with a local row change. That is where idempotency keys and reconciliation come in — see [Topic 03](03-idempotency-and-replay.md).

## 3. Vulnerable code

```ts
// vulnerable — deliberately non-atomic
export async function reserveSeat(store: MemorySeatStore): Promise<boolean> {
  const available = await store.readSeats(); // check
  if (available <= 0) return false;
  await store.writeSeats(available - 1);     // act — window between these lines
  return true;
}
```

The lab's `MemorySeatStore` inserts a small artificial delay inside `readSeats` and `writeSeats`. That does not create the bug; it only makes the existing window wide enough for a deterministic test. With `seats = 1` and two calls fired with `Promise.all`, both see `1` and both report success.

**Impact.** Oversold inventory, negative balances, multiple redemptions of a single-use coupon, and lost updates where one request overwrites another's change.

## 4. Secure solution

For the lab, the store exposes one synchronous conditional operation:

```ts
export class MemorySeatStore {
  constructor(private _seats: number) {}

  get seats(): number { return this._seats; }

  // No await between the check and the change. In one JS process, this is atomic.
  tryReserve(): boolean {
    if (this._seats <= 0) return false;
    this._seats -= 1;
    return true;
  }
}

export function reserveSeat(store: MemorySeatStore): boolean {
  return store.tryReserve();
}
```

The equivalent production pattern is a conditional update in the database:

```sql
-- The predicate is part of the write. Check rowCount === 1.
UPDATE seats
   SET remaining = remaining - 1
 WHERE event_id = $1 AND remaining > 0;
```

If `rowCount` is `0`, the seat was already gone; return a normal "sold out" result. Do not retry blindly — a retry is a new decision, and the caller should see the current state.

For a read-modify-write that needs the old value (for example, computing a new balance from several fields), use a transaction with a row lock instead:

```sql
BEGIN;
SELECT balance FROM accounts WHERE id = $1 FOR UPDATE;
-- compute in the application
UPDATE accounts SET balance = $2 WHERE id = $1;
COMMIT;
```

The second caller blocks at `SELECT ... FOR UPDATE` until the first commits, then sees the updated row. Keep transactions short: PostgreSQL waits indefinitely for a conflicting lock, so never hold one open while waiting for user input or a slow external call.

## 5. Verification

The [race condition lab](../examples/race-condition/README.md) starts with one seat and fires two reservations concurrently. The vulnerable version returns two successes; the secure version returns exactly one and leaves `seats = 0`.

```bash
npm install
npm test
```

What the test proves: a synchronous conditional decrement is atomic within one Node.js process. What it does **not** prove: that two server instances, a PostgreSQL transaction, or an external payment call behave correctly. Those need database constraints, the SQL patterns above, and provider idempotency. Concurrency tests that pass locally are evidence about the local design, not a guarantee about a distributed deployment.

### Key takeaways

- A check and a later write are two operations; an attacker can land between them.
- Put the condition in the write (`WHERE remaining > 0`) and check affected rows.
- A lock held across an `await` is not a critical section.
- A single-process lock does not protect multiple instances; use the database.
- Keep locked transactions short and acquire locks in a consistent order to avoid deadlocks.

### References

- [PostgreSQL 19 — Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html) — row-level `FOR UPDATE` locks, deadlocks, and advisory locks.
- [OWASP Business Logic Security Cheat Sheet — Prevent Race Conditions](https://cheatsheetseries.owasp.org/cheatsheets/Business_Logic_Security_Cheat_Sheet.html) — critical sections, transactions, locks, and conditional updates.
- [CWE-367: Time-of-check Time-of-use Race Condition](https://cwe.mitre.org/data/definitions/367.html).
