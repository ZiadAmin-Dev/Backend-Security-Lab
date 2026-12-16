# Secure browser security examples

Eight focused modules map to the Stage 08 roadmap topics:

| Module | Topics |
|---|---|
| `xssContexts.ts` | Reflected, stored and DOM XSS concepts, context-aware encoding, safe sinks, sanitization |
| `csrf.ts` | Synchronizer/signed double-submit tokens, SameSite, Fetch Metadata, Origin checks |
| `cors.ts` | Allowlisted origins, credentialed CORS, `Vary: Origin`, browser vs non-browser reads |
| `csp.ts` | Strict nonce-based policy, `frame-ancestors`, report-only, unsafe keywords |
| `securityHeaders.ts` | Content types, nosniff, X-Frame-Options, HSTS, Referrer-Policy |
| `framing.ts` | Clickjacking, framing headers, SameSite limits, transaction authorization |
| `redirects.ts` | Open redirect prevention through key mapping and parsed URL components |
| `browserStorage.ts` | localStorage risks, memory tokens, HttpOnly cookies, cookie scope |

Comments are written conversationally to explain *why* each decision matters. Browser decisions are modelled as pure functions: no real browser, cookie jar, CSP engine or network service is contacted. All origins, tokens and names are fake.

Run from `learning-path/08-browser-security/`:

```sh
npm install
npm test
npm run typecheck
```

## Limits

These tests show what a browser *would* decide under a given policy. They cannot prove a specific browser version's implementation, real cookie behaviour, or that a real CSP was delivered on every response. Verify those with a browser and HTTP-level checks in a real deployment.
