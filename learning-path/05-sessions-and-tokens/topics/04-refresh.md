# 04 — Refresh token lifecycle

## The vulnerable decision

[`examples/vulnerable/src/insecureTokens.ts`](../examples/vulnerable/src/insecureTokens.ts) returns a predictable string and never tracks use:

```ts
return `refresh-${userId}-fixed`;
```

## The secure decision

[`examples/secure/src/refresh.ts`](../examples/secure/src/refresh.ts) issues random tokens in families, marks each as used, and revokes the family on reuse:

```ts
if (record.used) {
  family.revoked = true;
  throw new Error('Refresh token reuse detected');
}
```

## Root cause

A refresh token is a long-lived credential. If it is predictable, anyone can derive it; if it is reusable, a single leak grants access until explicit revocation. The vulnerable version has neither property fixed.

## Trust boundary crossed

Client → authorization server at refresh time. The server must treat every refresh presentation as a potential theft, because it cannot distinguish a legitimate retry from an attacker using a copy.

## Attacker capability

Derive a token for any user, replay a leaked token indefinitely, and keep issuing access tokens after the victim changes a password.

## Mitigation mechanism

- `randomBytes(32)` removes predictability.
- Each token is stored as a hash; a store leak does not hand over usable credentials.
- Rotation marks the presented token used and returns a new one in the same family.
- Reuse of a spent token revokes the whole family — the safe failure when retry and theft are indistinguishable.
- `revokeFamily` supports logout, password change and suspicious-login response.

## Trade-offs and limits

Reuse detection can log out a legitimate client that retried after a network failure. Families must be coordinated across services; this in-memory store is not. Very short access tokens plus rotation is a balance, not a guarantee.

## Source

[RFC 9700](https://www.rfc-editor.org/rfc/rfc9700) — refresh token rotation and sender-constraining guidance.

## Proof and further reading

- Diagram: [04 — Refresh](../diagrams/04-refresh.md)
- Test: [`examples/secure/tests/refresh.test.ts`](../examples/secure/tests/refresh.test.ts)
