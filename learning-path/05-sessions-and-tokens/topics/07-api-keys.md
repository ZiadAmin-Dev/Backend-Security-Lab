# 07 — API key security

## 1. The Problem

A background job calls a third-party API. To keep it simple, someone puts the key in the URL:

```
https://api.example.test/data?key=lab_secret_key
```

That URL is now in browser history if anyone opens it, in proxy and server logs, in `Referer` headers sent to other sites, and probably in a screenshot of a bug report. The key grants whatever the job can do, with no limit and no expiry. Rotating it means editing configuration in three places.

An API key is a password for a program. We would never put a user's password in a URL, so we should not do this with a key either.

## 2. The Concept

An **API key** identifies a calling service. Unlike a user password, it usually lives in configuration and is used by automation. Essential properties:

- **Entropy** — enough randomness that guessing is impossible.
- **Storage as a hash** — the server keeps a one-way value, not the raw key.
- **Scope** — what the key may do (`read`, `write`), not a global pass.
- **Usage limit** — a cap on calls, so a leak has bounded blast radius.
- **Rotation** — issue a new key and revoke the old one, ideally often enough to be routine.
- **Revocation** — kill a key immediately when it leaks.
- **Transport** — send it in an `Authorization` header, not in a URL.

A display prefix (`lab_...`) helps an operator recognise a key in dashboards without exposing the whole secret.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureOAuth.ts`](../examples/vulnerable/src/insecureOAuth.ts):

```ts
export function buildApiUrl(apiKey: string): string {
  return `https://api.example.test/data?key=${apiKey}`;
}
```

Why it fails: URLs are recorded in places we do not control. There is no scope or limit, so anyone holding the string can call every endpoint as often as they like. The vulnerable code also has no rotation or revocation path.

Exploitation: grep a log for `key=`, copy the value, and call the API directly. Nothing distinguishes the attacker from the legitimate job.

## 4. Secure Solution

[`examples/secure/src/apiKeys.ts`](../examples/secure/src/apiKeys.ts):

```ts
const raw = `lab_${randomBytes(24).toString('hex')}`;
keys.set(hashKey(raw), { prefix: raw.slice(0, 8), scopes: [...scopes], usageLimit, usage: 0, revoked: false });

function verify(raw: string, requiredScope: string): boolean {
  const record = keys.get(hashKey(raw));
  if (record === undefined || record.revoked) return false;
  if (!record.scopes.includes(requiredScope)) return false;
  if (record.usage >= record.usageLimit) return false;
  record.usage++;
  return true;
}
```

What each part buys you:

- `randomBytes(24)` gives high entropy. The `lab_` prefix is only for display; the stored hash is the lookup key.
- `hashKey` means a leaked database table does not contain usable credentials.
- The scope check enforces least privilege: a reporting job with `read` cannot write.
- The usage counter bounds damage from a leak or a buggy client looping forever.
- `revoke` tombstones a key; `rotate` revokes the old value and returns a new key with the same scopes and limit.
- `apiRequest` puts the key in an `Authorization` header, keeping it out of URLs and history.

## 5. Verification

[`examples/secure/tests/apiKeys.test.ts`](../examples/secure/tests/apiKeys.test.ts) proves that scopes and usage limits are enforced, revocation stops a key, rotation returns a different secret while preserving scope, and the request builder does not place the key in the URL.

These tests prove local behaviour. They cannot prove that a real proxy avoids logging headers — that is a configuration and monitoring concern in Stage 16.

**Key takeaways:** treat service credentials like passwords; random and hashed at rest, narrow scope, capped usage, rotatable, revocable, and carried in headers rather than URLs.

Diagram: [07 — API keys](../diagrams/07-api-keys.md). Sources: [OWASP ASVS 5.0.0](https://asvs.owasp.org/), [RFC 6749](https://www.rfc-editor.org/rfc/rfc6749).
