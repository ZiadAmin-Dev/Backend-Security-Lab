# 04 — Refresh token lifecycle

## 1. The Problem

Access tokens are deliberately short-lived — say fifteen minutes. That is good for security but terrible for user experience if the user must type a password every fifteen minutes. The usual answer is a **refresh token**: a longer-lived credential that quietly gets a new access token.

Now the real problem: that refresh token was found in a log file. It keeps working for days. Every time the legitimate user refreshes, nothing invalidates the stolen copy. An attacker can mint access tokens forever without ever knowing the password.

## 2. The Concept

- **Access token** — short-lived, sent to the API on every request.
- **Refresh token** — longer-lived, sent only to the authorization server, never to the API.
- **Rotation** — every refresh presents one token and receives a different one. The old value is burned.
- **Reuse detection** — if a burned token appears again, treat it as theft.
- **Family** — all tokens descended from one login. Revoking the family kills every descendant.
- **Revocation** — invalidate a family on logout, password change or a suspicious event.

The tricky part: a client retrying after a network failure looks exactly like an attacker replaying a stolen token. We cannot tell them apart, so the safe choice is to revoke the family and make the user log in again.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureTokens.ts`](../examples/vulnerable/src/insecureTokens.ts):

```ts
export function issueRefresh(userId: string): string {
  return `refresh-${userId}-fixed`;
}

export function useRefresh(token: string): boolean {
  return token.startsWith('refresh-');
}
```

Why it fails:

- The token is derived from the user id and a constant. Anyone who knows the format can generate a token for any account.
- There is no record of use, so replay is free. There is no rotation, no family, nothing to revoke.
- A token in a log or a URL remains useful indefinitely.

Exploitation: read `refresh-alice-fixed` from a log, send it to the authorization server, receive access tokens without ever authenticating.

## 4. Secure Solution

[`examples/secure/src/refresh.ts`](../examples/secure/src/refresh.ts):

```ts
function rotate(token: string): string {
  const record = tokens.get(hash(token));
  if (record === undefined) throw new Error('Unknown refresh token');
  const family = families.get(record.familyId);
  if (family === undefined || family.revoked) throw new Error('Family revoked');

  if (record.used) {
    family.revoked = true;
    throw new Error('Refresh token reuse detected');
  }
  record.used = true;
  return issue(record.familyId);
}
```

What matters here:

- `issue` uses `randomBytes(32)`, so tokens cannot be derived from a user id.
- Only a SHA-256 hash is stored. A leaked store does not hand over live credentials.
- On success we mark the presented token used and issue a **new** one in the same family. A stolen copy of the old value is now useless.
- If a used token comes back, we cannot distinguish retry from theft, so we revoke the whole family. This is a deliberate false-positive trade-off.
- `revokeFamily` gives logout and incident response a single switch for every token from that login.

## 5. Verification

[`examples/secure/tests/refresh.test.ts`](../examples/secure/tests/refresh.test.ts) checks that rotation returns a different token, that replaying the old one throws `Refresh token reuse detected`, that the family is marked revoked, and that even the new token then fails.

**Key takeaways:** refresh tokens are credentials, not conveniences; make them random, store hashes, rotate every use, revoke the family on reuse, and accept that a retry may log the user out. This store is in memory — a real service needs shared state.

Diagram: [04 — Refresh](../diagrams/04-refresh.md). Source: [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700).
