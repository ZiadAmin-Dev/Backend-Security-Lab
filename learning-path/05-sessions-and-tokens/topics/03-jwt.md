# 03 — JWT security

## The vulnerable decision

[`examples/vulnerable/src/insecureTokens.ts`](../examples/vulnerable/src/insecureTokens.ts) treats a JWT as encoded JSON:

```ts
return JSON.parse(Buffer.from(token, 'base64url').toString('utf8'));
```

## The secure decision

[`examples/secure/src/jwt.ts`](../examples/secure/src/jwt.ts) uses `jose` and a checklist:

```ts
const header = decodeProtectedHeader(token);
if (header.alg !== 'HS256') throw new Error('Algorithm not allowed');
const key = keys.get(header.kid);
const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'], issuer, audience });
if (payload.typ !== expectedType) throw new Error('Wrong token type');
```

## Root cause

Encoding is reversible; signing proves integrity. The vulnerable version never verifies a signature, so every claim is just a suggestion from the caller. A second root cause is trusting the token's header to decide which algorithm or key to use.

## Trust boundary crossed

Anywhere a token arrives from a caller, a redirect, or another service. The token crosses from "untrusted string" to "basis for a decision"; verification is the gate.

## Attacker capability

Rewrite `sub` to another user, change `typ` from `refresh` to `access`, remove expiry, send `alg: none`, or set `kid` to a key the attacker controls. Without `iss`/`aud` checks, a token minted for another service works here.

## Mitigation mechanism

- Allowlist algorithms in our code; the header only selects a key after that.
- Look up `kid` in our own key ring; never accept a key embedded in the token.
- `jwtVerify` checks signature, `exp`, `nbf`, `iss` and `aud` when we pass the expected values.
- Check `typ` ourselves so an access token cannot become an identity token.
- Rotate keys by adding a new `kid` and keeping old keys until their tokens expire.

## Trade-offs and limits

Keeping old keys extends the window in which a stolen old token works. Short expiry increases re-authentication. The mock key ring is not a JWKS endpoint; real deployments need trusted metadata and key distribution (Stage 19).

## Source

[RFC 7519](https://www.rfc-editor.org/rfc/rfc7519) — registered claims, validation steps and trust decisions.

## Proof and further reading

- Diagram: [03 — JWT](../diagrams/03-jwt.md)
- Test: [`examples/secure/tests/jwt.test.ts`](../examples/secure/tests/jwt.test.ts)
- Insecure test: [`examples/vulnerable/tests/insecureTokens.test.ts`](../examples/vulnerable/tests/insecureTokens.test.ts)
