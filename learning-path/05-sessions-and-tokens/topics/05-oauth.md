# 05 — OAuth 2.0 and PKCE

## The vulnerable decision

[`examples/vulnerable/src/insecureOAuth.ts`](../examples/vulnerable/src/insecureOAuth.ts) matches redirects with a substring, makes `state` optional, and never burns a code:

```ts
if (!redirectUri.includes('example.test')) throw new Error('Bad redirect');
const code = 'fixed-code-1234';
```

## The secure decision

[`examples/secure/src/oauth.ts`](../examples/secure/src/oauth.ts) uses exact registration, required `state`, PKCE S256 and single-use codes:

```ts
if (!client.redirectUris.includes(input.redirectUri)) throw new Error('Redirect URI not registered');
if (input.state.length < 16) throw new Error('State is missing or too short');
if (pkceChallenge(verifier) !== record.codeChallenge) throw new Error('PKCE verification failed');
```

## Root cause

The authorization code was treated as a secret that only the right client would receive. It is not secret by itself: it travels through the browser. Security comes from binding it to an exact redirect URI, a browser session (`state`) and an initiating client (PKCE).

## Trust boundary crossed

Authorization server → browser → client callback. Every value on that path is observable or modifiable by the browser and possibly by an attacker.

## Attacker capability

Steal the code via a loosely matched redirect, inject a code into a victim's session without `state`, or replay a fixed code without PKCE and client binding. A mix-up attack sends the client to an attacker-controlled authorization server.

## Mitigation mechanism

- Exact string comparison against registered URIs, never patterns.
- High-entropy `state` bound to the browser session.
- PKCE S256: the client keeps a verifier; the server stores only its hash.
- Single-use codes burned before tokens are issued.
- `assertIssuer` compares the issuer identity stored at flow start with the one in the response, defeating mix-up.

## Trade-offs and limits

Exact redirects make dynamic callbacks harder. PKCE needs a verifier store in the client. RFC 9700 deprecates the implicit and resource-owner password grants; the client credentials flow is appropriate when the client acts for itself. Consent and scope minimization are design decisions, not code in this module.

## Source

[RFC 6749](https://www.rfc-editor.org/rfc/rfc6749) for roles and flows; [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700) for exact matching, PKCE and mix-up defence.

## Proof and further reading

- Diagram: [05 — OAuth](../diagrams/05-oauth.md)
- Test: [`examples/secure/tests/oauth.test.ts`](../examples/secure/tests/oauth.test.ts)
- Insecure test: [`examples/vulnerable/tests/insecureOAuth.test.ts`](../examples/vulnerable/tests/insecureOAuth.test.ts)
