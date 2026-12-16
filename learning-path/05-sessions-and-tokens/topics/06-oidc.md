# 06 — OpenID Connect

## 1. The Problem

Your app receives an OAuth access token and reads `sub: alice` from it to decide who is logged in. That looks reasonable — until you remember that an access token is meant for an **API**, and any API the token was issued for can see it. A malicious API, a log, or a proxy could expose it, and it says nothing about *this* login attempt.

The app has confused "this client may read data" with "Alice just authenticated here". Those are different questions, and using the wrong token for them is called **token substitution**.

## 2. The Concept

**OpenID Connect (OIDC)** is a thin identity layer on top of OAuth 2.0:

- OAuth answers: *what may this client access?* → **access token**.
- OIDC answers: *who authenticated, and when?* → **ID token**.

An ID token is a signed JWT with claims including:

- `iss` — issuer identifier; `sub` — subject, the user's id at that issuer;
- `aud` — audience, which must include our client id;
- `exp`, `iat` — time bounds;
- `nonce` — a value from the authentication request, returned in the ID token.

The **`nonce`** is the key OIDC-specific check. It binds the ID token to one browser session. Without it, an attacker can replay an old ID token into a different session and be authenticated as that user.

OIDC also defines a `UserInfo` endpoint for additional profile claims, and `acr`/`amr` claims describing how authentication happened. Those are beyond this lab.

## 3. Vulnerable Code

The insecure token module has no concept of token type or nonce:

```ts
export function decodeToken(token: string): TokenLike {
  return JSON.parse(Buffer.from(token, 'base64url').toString('utf8')) as TokenLike;
}
```

An attacker can submit any access token whose decoded payload contains a `sub` value. There is no signature, so they can also edit it. Even a correctly signed access token would pass, because nothing distinguishes it from an ID token.

## 4. Secure Solution

[`examples/secure/src/oidc.ts`](../examples/secure/src/oidc.ts) adds the identity-specific checks on top of the JWT verifier:

```ts
export async function verifyIdToken(service, token, expectedNonce) {
  const payload = await service.verify(token, 'id');
  if (payload.nonce !== expectedNonce) throw new Error('Nonce mismatch');
  if (typeof payload.sub !== 'string' || payload.sub.length === 0) {
    throw new Error('Missing subject');
  }
  return payload;
}
```

Explain it piece by piece:

- `service.verify(token, 'id')` runs the full JWT checklist and then requires `typ === 'id'`. An access token fails here, so substitution is blocked.
- `payload.nonce !== expectedNonce` compares the claim to the value our session stored when the flow began. A replayed token from another flow has a different nonce and is rejected.
- A non-empty `sub` is required because an identity token without a subject tells us nothing about who logged in.

The ID token in the lab is created with `service.sign({ subject, type: 'id', claims: { nonce } })`, which puts those claims into the signed payload.

## 5. Verification

[`examples/secure/tests/oidc.test.ts`](../examples/secure/tests/oidc.test.ts) checks three cases: a correctly signed ID token with the expected nonce is accepted; a different nonce is rejected; and an access token presented as an ID token is rejected with `Wrong token type`.

**Key takeaways:** OAuth is not authentication; an ID token is the identity artifact and must be requested and verified as type `id`; `nonce` binds it to the browser session; `sub` is the user identifier at the issuer. The lab signs ID and access tokens with the same mock key ring — production uses separate keys and discovery metadata.

Diagram: [06 — OIDC](../diagrams/06-oidc.md). Source: [OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html).
