# Vulnerable REST API examples

> **Warning: Intentionally Vulnerable Training Code**
>
> These modules contain deliberate weaknesses. Run them only in the local lab. Do not deploy them, use real credentials, or connect them to real systems.

The examples are split by topic, not packed into one file:

- `insecureInventory.ts` — an undocumented debug route and an unlisted beta host
- `insecureValidation.ts` — any method, any type, whole-object responses, parser detail in errors
- `insecureApiAuthz.ts` — gateway check treated as object authorization, existence oracle
- `insecurePagination.ts` — caller-controlled page size and SQL column
- `insecureRateLimit.ts` — one global counter, no refill, no cost or budget
- `insecureGraphql.ts` — no depth, amount or batch limits; introspection on
- `insecureWebsocket.ts` — plaintext, ignored origin, token in URL, no frame limit
- `insecureGrpc.ts` — TLS ignored, no metadata checks, reflection on
- `insecureWebhook.ts` — no signature, replay processed twice, internal callback accepted

Each test documents one failure. The matching secure modules are in `examples/secure/src/`. No real service runs in the lab.

Run from `learning-path/09-rest-api-security/`:

```sh
npm install
npm test
```
