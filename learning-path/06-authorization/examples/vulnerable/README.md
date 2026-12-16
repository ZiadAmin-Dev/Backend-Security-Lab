# Vulnerable authorization examples

> **Warning: Intentionally Vulnerable Training Code**
>
> These modules contain deliberate weaknesses. Run them only in the local lab. Do not deploy them, use real credentials, or connect them to real systems.

The examples are split by topic, not packed into one file:

- `insecureObjectAccess.ts` — BOLA/IDOR: an id alone returns any order, internal fields included
- `insecureFunctionAccess.ts` — BFLA: guessed admin paths and changed verbs reach privileged code
- `insecurePropertyAccess.ts` — BOPLA: mass assignment on write, whole-object exposure on read
- `insecureTenant.ts` — shared cache keys, delimiter collisions, a job with no tenant context
- `insecureFreshness.ts` — a never-invalidated decision and a check/use gap
- `insecureDelegation.ts` — a service lending its privilege, a spoofable identity header

Each test documents one failure. The matching secure modules are in `examples/secure/src/`.

Run from `learning-path/06-authorization/`:

```sh
npm install
npm test
```
