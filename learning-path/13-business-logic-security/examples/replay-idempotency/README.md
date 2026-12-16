# Lab 4 — Replay, idempotency, and quotas

**Invariants:** a callback is applied at most once per event key; quota is capped per user and per tenant.

| Version | What to look at |
|---|---|
| `vulnerable/src/webhook.ts` | Every delivery appends a charge. There is no key memory and no quota. |
| `secure/src/webhook.ts` | `seen` deduplicates; a `tenantId:userId` bucket caps value. Duplicates are checked before quota so they do not consume a slot. |

Run from the stage root: `npm test examples/replay-idempotency`.

The vulnerable test shows two charges from one event. The secure tests fail if deduplication is removed, if a duplicate consumes quota, or if the bucket key drops the tenant.

**Production pattern.** Replace the in-memory `Set` with a durable table and `UNIQUE (tenant_id, operation, idempotency_key)`. Insert the key with a `processing` state before the external call, store a fingerprint of the request parameters, and reject reuse with different parameters. Authorize before returning a cached result — possession of a key is not authorization. After the provider's retry window expires, reconcile the external outcome.

**Reset:** no persistent state; nothing to clean up.

**Limits:** local deduplication proves in-process behavior only. It does not model a provider's retention window, a crash between the charge and the saved result, or distributed quota counters. Those need shared storage and an explicit reconciliation job.
