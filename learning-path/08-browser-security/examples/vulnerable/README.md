# Vulnerable browser security examples

> **Warning: Intentionally Vulnerable Training Code**
>
> These modules contain deliberate weaknesses. Run them only in the local lab. Do not deploy them, use real credentials, or connect them to real systems.

The examples are split by topic, not packed into one file:

- `insecureXss.ts` — raw interpolation, an unsafe sink and a one-tag blocklist
- `insecureCsrf.ts` — no token, a lookalike Referer check and state-changing GETs
- `insecureCors.ts` — reflected origin plus credentials, no `Vary`
- `insecureCsp.ts` — `unsafe-inline`, `unsafe-eval` and a framing meta tag
- `insecureHeaders.ts` — obsolete `ALLOW-FROM`, no nosniff, JSON served as HTML
- `insecureRedirect.ts` — prefix matching beaten by userinfo and a lookalike host
- `insecureStorage.ts` — script-readable token and a badly scoped cookie

Each test documents one failure. The matching secure modules are in `examples/secure/src/`. No browser runs in the lab — the vulnerable functions only return the strings and decisions a browser would receive.

Run from `learning-path/08-browser-security/`:

```sh
npm install
npm test
```
