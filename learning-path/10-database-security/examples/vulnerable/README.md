# Vulnerable database security examples

> **Warning: Intentionally Vulnerable Training Code**
>
> These modules contain deliberate weaknesses. Run them only in the local lab. Do not deploy them, use real credentials, or connect them to real systems.

The examples are split by topic, not packed into one file:

- `insecureClassification.ts` — whole-object responses, no masking, no retention
- `insecureRoles.ts` — one superuser account owning tables, ALL to PUBLIC, any host
- `insecureRls.ts` — owner bypass, permissive-only policies, silently filtered backup
- `insecureTenantContext.ts` — plain SET, no reset on release, all rows with no context
- `insecureDefiner.ts` — untrusted `search_path`, PUBLIC execute, unreviewed extensions
- `insecureQueryAbuse.ts` — no limit, no timeout, infinite pool, deadlock, unsafe migration
- `insecureEncryption.ts` — ECB, fixed nonce, hardcoded key, no rotation
- `insecureLifecycle.ts` — untested plaintext backup, writable replica, secret logs, open exports
- `insecureBoundaries.ts` — shared database, no region, context-free events, no rotation plan

Each test documents one failure. The matching secure modules are in `examples/secure/src/`. No database server runs in the lab.

Run from `learning-path/10-database-security/`:

```sh
npm install
npm test
```
