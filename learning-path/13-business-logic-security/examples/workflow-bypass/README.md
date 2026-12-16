# Lab 2 — Workflow bypass

**Invariant:** a booking reaches `confirmed` only from `payment_authorized`, and a terminal state cannot be replayed.

| Version | What to look at |
|---|---|
| `vulnerable/src/booking.ts` | `confirmBooking` writes the final state without reading the current one. |
| `secure/src/booking.ts` | A single `ALLOWED` table drives every transition; `confirmed` has no exits. |

Run from the stage root: `npm test examples/workflow-bypass`.

The vulnerable tests show a draft booking confirmed and a confirmed booking confirmed again. The secure tests fail if a transition check is removed.

**Reset:** no persistent state; nothing to clean up.

**Limits:** this is a state machine in one object, not a durable, concurrent workflow. Real workflows store state in a database, expire partial states, and apply the same transition rules in webhook handlers and background jobs. Those entry points are the usual bypass route.
