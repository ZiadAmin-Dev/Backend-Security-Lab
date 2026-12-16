# 07 — API key security

## The vulnerable decision

[`examples/vulnerable/src/insecureOAuth.ts`](../examples/vulnerable/src/insecureOAuth.ts) builds this URL:

```ts
`https://api.example.test/data?key=${apiKey}`
```

## The secure decision

[`examples/secure/src/apiKeys.ts`](../examples/secure/src/apiKeys.ts) issues random keys, stores only hashes, scopes and limits them, and sends them in a header instead of a URL:

```ts
{ url: baseUrl, headers: { Authorization: `Bearer ${apiKey}` } }
```

## Root cause

An API key is a password for a program, but it is often treated as configuration text. Two mistakes follow: putting it where systems routinely record URLs, and giving it unlimited authority forever.

## Trust boundary crossed

Service → service. The caller is not a browser user; the credential must identify the program and carry only its permissions.

## Attacker capability

Read the key from browser history, proxy logs, Referer headers or a repository; then call every endpoint the key allows, as often as they like.

## Mitigation mechanism

- `randomBytes(24)` gives high entropy; a display prefix identifies a key without exposing it.
- SHA-256 hashes at rest mean a store leak does not hand over usable keys.
- Scopes and a usage limit bound what a stolen key can do.
- `revoke` tombstones a key; `rotate` revokes the old one and issues a replacement with the same scope.

## Trade-offs and limits

Rotation is only useful if clients actually update their config; that operational work is the cost. Usage limits must be shared across instances to be meaningful at scale. A header still lands in logs if a proxy is misconfigured — Stage 16 covers logging hygiene.

## Source

[OWASP ASVS 5.0.0](https://asvs.owasp.org/) and the OAuth 2.0 client credential guidance in [RFC 6749](https://www.rfc-editor.org/rfc/rfc6749).

## Proof and further reading

- Diagram: [07 — API keys](../diagrams/07-api-keys.md)
- Test: [`examples/secure/tests/apiKeys.test.ts`](../examples/secure/tests/apiKeys.test.ts)
- Insecure test: [`examples/vulnerable/tests/insecureOAuth.test.ts`](../examples/vulnerable/tests/insecureOAuth.test.ts)
