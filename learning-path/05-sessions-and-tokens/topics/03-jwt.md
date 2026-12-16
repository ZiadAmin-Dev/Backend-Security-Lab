# 03 — JWT security

## 1. The Problem

A backend receives this string from a caller:

```
eyJhbGciOiJub25lIn0.eyJzdWIiOiJhZG1pbiJ9.
```

It decodes the middle part, sees `"sub": "admin"`, and grants admin access. Nothing was signed. The caller simply wrote the identity they wanted.

This happens because developers hear "JWT is a secure token" and assume the format provides security. It does not. A JWT is a **container** for claims; security comes from the signature and from checking the claims against what your application expects.

## 2. The Concept

A JSON Web Token has three Base64url parts separated by dots:

- **Header** — usually `alg` (algorithm) and `kid` (key id).
- **Payload** — claims such as `sub` (subject), `iss` (issuer), `aud` (audience), `exp` (expiration), `nbf` (not before), `iat` (issued at), `typ` (token type).
- **Signature** — proof that the first two parts were not changed.

Important distinctions:

- **Encoding is not encryption.** Anyone can decode the payload. Never put passwords or secrets in a JWT.
- **Signing proves integrity**, not confidentiality. It says "this data was not changed by someone without the key".
- **A claim is a statement, not a fact.** We trust it only after verification.
- **The header selects a key; it must not decide what is acceptable.** Otherwise an attacker chooses `alg: none` or points `kid` at their own key.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureTokens.ts`](../examples/vulnerable/src/insecureTokens.ts):

```ts
export function encodeToken(payload: TokenLike): string {
  return Buffer.from(JSON.stringify(payload)).toString('base64url');
}

export function decodeToken(token: string): TokenLike {
  const parsed = JSON.parse(Buffer.from(token, 'base64url').toString('utf8'));
  return parsed as TokenLike;
}
```

Why it fails: there is no signature at all. The `as TokenLike` is a TypeScript assertion, erased at runtime — it proves nothing. `exp` is never compared with the clock, `iss` and `aud` are never checked, and the type (`access` or `refresh`) is whatever the caller says.

Exploitation: take a legitimate token, decode the payload, change `sub` to another user, re-encode it, and send it back. The server believes the edited claims. The same trick changes `typ: access` to `typ: refresh` or removes expiry.

## 4. Secure Solution

[`examples/secure/src/jwt.ts`](../examples/secure/src/jwt.ts) uses the `jose` library so the cryptography is not hand-written:

```ts
const header = decodeProtectedHeader(token);
if (header.alg !== 'HS256') throw new Error('Algorithm not allowed');
if (typeof header.kid !== 'string') throw new Error('Missing key id');
const key = keys.get(header.kid);
if (key === undefined) throw new Error('Unknown key id');

const { payload } = await jwtVerify(token, key, {
  algorithms: ['HS256'], issuer, audience,
});
if (payload.typ !== expectedType) throw new Error('Wrong token type');
```

Read it as a checklist:

1. `decodeProtectedHeader` only reads the header. We use `kid` to look up a key in **our own** map — never a key supplied by the token.
2. The algorithm is allowlisted in our code. The header cannot talk us into `none` or a different algorithm.
3. `jwtVerify` checks the signature and, because we passed expected values, `iss`, `aud`, `exp` and `nbf`. A token minted for another service fails here.
4. We check `typ` ourselves, so an access token cannot be presented as proof of identity (see note 06).
5. `rotateKey` adds a new `kid` and keeps old keys in the ring. New tokens use the new key; live old tokens still verify until they expire.

## 5. Verification

[`examples/secure/tests/jwt.test.ts`](../examples/secure/tests/jwt.test.ts) has eight tests. They reject a forged `alg: none` header, an unknown `kid`, a wrong audience, an expired token, a not-yet-valid token and a token of the wrong type. One test proves rotation adds a new `kid` without breaking existing tokens.

Run `npm test` in the stage folder; the vulnerable test file shows the same tampering succeeding against the insecure decoder.

**Key takeaways:** JWT is a format, not a security control; Base64url is readable; always allowlist the algorithm, choose the key yourself, check issuer/audience/time/type, and rotate keys with overlapping validity.

Diagram: [03 — JWT](../diagrams/03-jwt.md). Source: [RFC 7519](https://www.rfc-editor.org/rfc/rfc7519).
