# Secure session and token examples

Seven focused modules map to the Stage 05 roadmap topics:

| Module | Topics |
|---|---|
| `sessions.ts` | Lifecycle, fixation, rotation, idle/absolute expiry, revocation, concurrent sessions, logout |
| `cookies.ts` | Attributes, prefixes, scope, session vs persistent |
| `jwt.ts` | Structure, algorithm allowlist, `iss`/`aud`/`exp`/`nbf`, `kid` and key rotation |
| `refresh.ts` | Access vs refresh, rotation, reuse detection, family revocation |
| `oauth.ts` | Roles, authorization code, PKCE, exact redirects, `state`, mix-up |
| `oidc.ts` | ID token validation, `nonce`, `sub` |
| `apiKeys.ts` | Entropy, hashing, scopes, rotation, revocation, usage limits |

Comments are written conversationally to explain *why* each decision matters. `jose` handles the cryptography; nothing is hand-rolled on the secure side. All values are fake and no external service is contacted.

Run from `learning-path/05-sessions-and-tokens/`:

```sh
npm install
npm test
npm run typecheck
```

## Limits

No real browser, email, or authorization server is involved. Distributed session stores, JWKS endpoints, and production cookie behaviour are discussed in later stages.
