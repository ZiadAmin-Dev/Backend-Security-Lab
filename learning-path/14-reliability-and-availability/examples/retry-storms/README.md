# Lab 4 — Retry storms

**Properties:** retries are capped and spread out; a failing dependency is isolated by a circuit breaker.

| Version | What to look at |
|---|---|
| `vulnerable/src/retry.ts` | Three immediate retries per caller; fifty callers produce 150 dependency calls. |
| `secure/src/retry.ts` | Capped exponential backoff with injected jitter; a three-state circuit breaker with an injected clock. |

Run from the stage root: `npm test examples/retry-storms`.

The vulnerable test counts calls; the secure tests assert exact delay sequences, jitter spread, the attempt cap, and the closed → open → half-open → closed transitions.

**Reset:** no persistent state; nothing to clean up.

**Limits:** the injected clock and jitter source make tests deterministic but do not prove statistical spread in a real fleet, nor that the dependency recovers. A circuit breaker in one process does not stop other instances from retrying; shared state and monitoring are production concerns. Retry only idempotent operations.
