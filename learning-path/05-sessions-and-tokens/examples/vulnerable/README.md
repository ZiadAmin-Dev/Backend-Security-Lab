# Vulnerable session and token examples

> **Warning: Intentionally Vulnerable Training Code**
>
> These modules contain deliberate weaknesses. Run them only in the local lab. Do not deploy them, use real credentials, or connect them to real systems.

The examples are split by topic, not packed into one file:

- `insecureSessions.ts` — session fixation, no expiry or rotation
- `insecureTokens.ts` — base64 "tokens", no signature or claim checks, replayable refresh
- `insecureOAuth.ts` — loose redirect matching, optional `state`, reusable codes, key in URL

Each test documents one failure. The matching secure modules are in `examples/secure/src/`.

Run from `learning-path/05-sessions-and-tokens/`:

```sh
npm install
npm test
```
