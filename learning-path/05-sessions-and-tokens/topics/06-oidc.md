# 06 — OpenID Connect

## The vulnerable decision

The insecure token module accepts any decoded object as proof of identity. There is no notion of a token *type*, so an access token can be used as an ID token, and no `nonce` binds it to the login flow.

## The secure decision

[`examples/secure/src/oidc.ts`](../examples/secure/src/oidc.ts) delegates signature and claim checks to the JWT service and adds OIDC-specific checks:

```ts
const payload = await service.verify(token, 'id');
if (payload.nonce !== expectedNonce) throw new Error('Nonce mismatch');
if (typeof payload.sub !== 'string') throw new Error('Missing subject');
```

## Root cause

OAuth 2.0 answers "what may this client access". OIDC adds "who authenticated". Treating those as the same thing is a category error: a token that authorizes an API call says nothing reliable about the person behind it unless it is an ID token bound to the browser session.

## Trust boundary crossed

Authorization server → client, through the browser. The client must decide whether this token is identity evidence and whether it belongs to *this* login attempt.

## Attacker capability

Substitute an access token for an ID token, replay an old ID token into a different browser session, or claim an ID token with no meaningful subject.

## Mitigation mechanism

- Request `typ: 'id'` from the verifier; access tokens are rejected for identity use.
- Reuse the JWT checks for signature, issuer, audience and time.
- Compare `nonce` to the value stored when the flow started, so a replayed token lands nowhere else.
- Require a non-empty `sub`, the identifier of the authenticated end user.

## Trade-offs and limits

The lab signs ID tokens with the same mock key ring as access tokens; production uses separate keys and discovery metadata. `acr`/`amr` and pairwise subject identifiers are not modelled here.

## Source

[OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html) — ID token claims, `nonce`, subject identifiers and security considerations.

## Proof and further reading

- Diagram: [06 — OIDC](../diagrams/06-oidc.md)
- Test: [`examples/secure/tests/oidc.test.ts`](../examples/secure/tests/oidc.test.ts)
