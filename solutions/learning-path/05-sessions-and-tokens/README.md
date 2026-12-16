# Solutions — Stage 05

Complete worked answers for the [Stage 05 exercises](../../../learning-path/05-sessions-and-tokens/exercises/README.md).

## Beginner — Recognize the issue

In `insecureTokens.ts`, `decodeToken()` does this:

```ts
return JSON.parse(Buffer.from(token, 'base64url').toString('utf8')) as TokenLike;
```

Base64url changes representation, not meaning. Anyone can encode a different `sub`, so the value is a claim the caller made, not a fact we verified. The secure version uses `jose` and checks signature, algorithm, key, issuer, audience, time and type.

## Intermediate — Fix and verify

Full implementation: [`examples/secure/src/jwt.ts`](../../../learning-path/05-sessions-and-tokens/examples/secure/src/jwt.ts)
Full tests: [`examples/secure/tests/jwt.test.ts`](../../../learning-path/05-sessions-and-tokens/examples/secure/tests/jwt.test.ts)

Core of the fix:

```ts
const header = decodeProtectedHeader(token);
if (header.alg !== 'HS256') throw new Error('Algorithm not allowed');
const key = keys.get(header.kid);
if (key === undefined) throw new Error('Unknown key id');
const { payload } = await jwtVerify(token, key, {
  algorithms: ['HS256'], issuer, audience,
});
```

Tests prove rejection of `alg: none`, unknown `kid`, wrong audience, expired and not-yet-valid tokens, wrong token type, and that rotation adds a new `kid` without breaking live tokens. They do not prove behaviour against a real JWKS endpoint or clock skew in production.

## Challenge — Repair a broken OAuth callback

### Findings

| # | Finding | Root cause | Fix |
|---:|---|---|---|
| 1 | Loose redirect matching | Substring check instead of registered allowlist | Exact string comparison |
| 2 | Optional `state` | Callback not bound to the browser session | Require high-entropy state |
| 3 | Reusable code | No single-use marker or client binding | Burn code on first successful exchange |
| 4 | Missing PKCE | Code not bound to the initiating client | Verify S256 challenge against verifier |
| 5 | API key in URL | Credential placed in query string | Send it in an Authorization header |

Finding 1 matters most because it leaks the authorization code; finding 3 turns one leak into unlimited reuse.

### Complete corrected implementation

File: [`src/secureOAuth.ts`](src/secureOAuth.ts)

```ts
import { createHash, randomBytes } from 'node:crypto';

export function pkceChallenge(verifier: string): string {
  return createHash('sha256').update(verifier).digest('base64url');
}

export function createSecureOAuth(clients: readonly {
  id: string; redirectUris: readonly string[];
}[]) {
  const codes = new Map<string, {
    clientId: string; state: string; codeChallenge: string; used: boolean;
  }>();

  function begin(input: {
    clientId: string; redirectUri: string; state: string; codeChallenge: string;
  }) {
    const client = clients.find((item) => item.id === input.clientId);
    if (client === undefined) throw new Error('Unknown client');
    if (!client.redirectUris.includes(input.redirectUri)) {
      throw new Error('Redirect URI not registered');
    }
    if (input.state.length < 16) throw new Error('State is required');
    const code = randomBytes(24).toString('hex');
    codes.set(code, { ...input, used: false });
    return { code, redirectUri: input.redirectUri, state: input.state };
  }

  function redeem(input: { code: string; codeVerifier: string; clientId: string }) {
    const record = codes.get(input.code);
    if (record === undefined || record.clientId !== input.clientId) throw new Error('Invalid code');
    if (record.used) throw new Error('Code already used');
    if (pkceChallenge(input.codeVerifier) !== record.codeChallenge) throw new Error('PKCE failed');
    record.used = true;
    return { accessToken: 'dummy-lab-access-token' };
  }

  function apiRequest(baseUrl: string, apiKey: string) {
    return { url: baseUrl, headers: { Authorization: `Bearer ${apiKey}` } };
  }

  return { begin, redeem, apiRequest };
}
```

### Tests that verify the fix

File: [`tests/secureOAuth.test.ts`](tests/secureOAuth.test.ts)

```ts
import { describe, expect, it } from 'vitest';
import { createSecureOAuth, pkceChallenge } from '../src/secureOAuth.js';

describe('Stage 05 challenge solution', () => {
  const oauth = createSecureOAuth([
    { id: 'client-a', redirectUris: ['https://client.example.test/cb'] },
  ]);
  const verifier = 'a-long-random-verifier';
  const state = 'state-1234567890abcdef';

  it('rejects a loose redirect and requires state', () => {
    expect(() => oauth.begin({
      clientId: 'client-a',
      redirectUri: 'https://attacker.test/?next=https://client.example.test/cb',
      state, codeChallenge: pkceChallenge(verifier),
    })).toThrow('Redirect URI not registered');
  });

  it('burns the code after PKCE succeeds', () => {
    const { code } = oauth.begin({
      clientId: 'client-a', redirectUri: 'https://client.example.test/cb',
      state, codeChallenge: pkceChallenge(verifier),
    });
    expect(oauth.redeem({ code, codeVerifier: verifier, clientId: 'client-a' }))
      .toEqual({ accessToken: 'dummy-lab-access-token' });
    expect(() => oauth.redeem({ code, codeVerifier: verifier, clientId: 'client-a' }))
      .toThrow('Code already used');
  });

  it('keeps the API key out of the URL', () => {
    const request = oauth.apiRequest('https://api.example.test/data', 'lab_key');
    expect(request.url).not.toContain('lab_key');
    expect(request.headers.Authorization).toBe('Bearer lab_key');
  });
});
```

Run with the stage's Vitest binary:

```sh
cd solutions/learning-path/05-sessions-and-tokens
../../../learning-path/05-sessions-and-tokens/node_modules/.bin/vitest run
```

Limitations: no real authorization server, browser, or PKCE verifier storage is modelled. The solution proves the server-side checks only.

## Safety note

All issuers, keys and tokens are fake. Never use a real provider or credential in this lab.
