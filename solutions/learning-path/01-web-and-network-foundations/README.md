# Solutions — Stage 01

Complete worked answers for the [Stage 01 exercises](../../../learning-path/01-web-and-network-foundations/exercises/README.md). Every exercise is solved with working code and tests, not only described.

## Beginner — Recognize the issue

The condition is:

```ts
if (origin !== undefined && origin !== ALLOWED_ORIGIN) {
  res.writeHead(403);
  res.end('Forbidden');
  return;
}
```

When `origin` is `undefined` — the normal case for `curl`, a server-side client, or many same-origin GET requests — the first part of the condition is false and the handler continues. A browser adds `Origin` automatically for cross-origin scripted requests; a non-browser client does not. The absence of the header is not evidence of safety.

The vulnerable test `returns sensitive data with no Origin and no credentials` demonstrates this by receiving `200` and dummy data.

## Intermediate — Fix and verify

Full reference implementation: [`examples/secure/src/server.ts`](../../../learning-path/01-web-and-network-foundations/examples/secure/src/server.ts)
Full reference tests: [`examples/secure/tests/server.test.ts`](../../../learning-path/01-web-and-network-foundations/examples/secure/tests/server.test.ts)

Core of the fix:

```ts
if (req.headers.authorization !== `Bearer ${expectedToken}`) {
  res.writeHead(401, { 'Content-Type': 'text/plain' });
  res.end('Unauthorized');
  return;
}

const headers: Record<string, string> = { 'Content-Type': 'application/json' };
const origin = req.headers.origin;
if (origin === ALLOWED_ORIGIN) {
  headers['Access-Control-Allow-Origin'] = origin;
  headers.Vary = 'Origin';
}
```

Reasoning:

- The credential check runs for every request, regardless of `Origin`.
- CORS headers are set only after authorization succeeds; they control browser script reads, not server access.
- `Vary: Origin` tells caches that the response depends on `Origin`.
- A missing or disallowed `Origin` does not deny an authorized non-browser client.

Tests prove: no token → 401; wrong token → 401; valid token → 200; allowed origin → explicit CORS header plus `Vary`; disallowed origin → no CORS header; `POST` → 405.

Limitations: this uses a static dummy token, no TLS, no cookies, and no CSRF protection. Those are later stages.

## Challenge — Fix a credentialed CORS handler

Original snippet:

```ts
app.get('/account', (req, res) => {
  if (req.headers.origin !== 'https://lab.example') {
    res.status(403).end();
    return;
  }
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.json({ balance: 100 });
});
```

### Findings and fixes

| # | Finding | Root cause | Impact | Fix |
|---:|---|---|---|---|
| 1 | No authentication | `Origin` treated as identity | Any caller can read the balance | Require a server-checked token |
| 2 | `Origin` used as authorization | Client-supplied claim | Absent or spoofed header bypasses the check | Never use it as the sole gate |
| 3 | `*` with credentials | Invalid CORS combination | Browsers reject the response; wildcard also allows any origin | Name the explicit allowed origin |
| 4 | No `Vary: Origin` | Response varies by `Origin` | Caches can serve the wrong variant | Add `Vary: Origin` |
| 5 | State method unchecked | Only `app.get` used | Not a flaw here, but future handlers need explicit method rules | Restrict methods where relevant |

Finding 1 matters most: it allows unauthenticated data access. Finding 3 is a correctness and browser-safety problem, but on its own does not stop a non-browser client.

### Complete corrected implementation

File: [`src/hardenedAccountServer.ts`](src/hardenedAccountServer.ts)

```ts
import { createServer, type Server } from 'node:http';

const ALLOWED_ORIGIN = 'https://lab.example';
const DUMMY_BALANCE = 100;

export function createAccountServer(
  env: Record<string, string | undefined> = {},
): Server {
  const expectedToken = env.LAB_DEMO_TOKEN ?? 'dummy-demo-token';

  return createServer((req, res) => {
    if (req.url !== '/account') {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }

    if (req.method !== 'GET') {
      res.writeHead(405, { 'Content-Type': 'text/plain', Allow: 'GET' });
      res.end('Method not allowed');
      return;
    }

    if (req.headers.authorization !== `Bearer ${expectedToken}`) {
      res.writeHead(401, { 'Content-Type': 'text/plain' });
      res.end('Unauthorized');
      return;
    }

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const origin = req.headers.origin;
    if (origin === ALLOWED_ORIGIN) {
      headers['Access-Control-Allow-Origin'] = origin;
      headers['Access-Control-Allow-Credentials'] = 'true';
      headers.Vary = 'Origin';
    }

    res.writeHead(200, headers);
    res.end(JSON.stringify({ balance: DUMMY_BALANCE }));
  });
}

export async function startAccountServer(
  env: Record<string, string | undefined> = {},
): Promise<{ server: Server; url: string }> {
  const server = createAccountServer(env);
  await new Promise<void>((resolve) =>
    server.listen(0, '127.0.0.1', () => resolve()),
  );
  const address = server.address();
  if (address === null || typeof address === 'string') {
    throw new Error('Server did not bind to a TCP port');
  }
  return { server, url: `http://127.0.0.1:${address.port}` };
}
```

The wildcard is gone, the origin is explicit, the credential check is independent of `Origin`, and `Vary: Origin` is present when the CORS header is set.

### Tests that verify the fix

File: [`tests/hardenedAccountServer.test.ts`](tests/hardenedAccountServer.test.ts)

```ts
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Server } from 'node:http';
import { startAccountServer } from '../src/hardenedAccountServer.js';

describe('Stage 01 challenge solution', () => {
  let server: Server;
  let url: string;

  beforeAll(async () => {
    ({ server, url } = await startAccountServer());
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  const auth = { Authorization: 'Bearer dummy-demo-token' };

  it('rejects no credentials even with the allowed Origin', async () => {
    const response = await fetch(`${url}/account`, {
      headers: { Origin: 'https://lab.example' },
    });
    expect(response.status).toBe(401);
  });

  it('uses an explicit origin with credentials for the allowed browser origin', async () => {
    const response = await fetch(`${url}/account`, {
      headers: { ...auth, Origin: 'https://lab.example' },
    });
    expect(response.status).toBe(200);
    expect(response.headers.get('access-control-allow-origin')).toBe(
      'https://lab.example',
    );
    expect(response.headers.get('access-control-allow-origin')).not.toBe('*');
    expect(response.headers.get('access-control-allow-credentials')).toBe('true');
    expect(response.headers.get('vary')).toBe('Origin');
  });

  it('does not grant browser reads to a disallowed origin', async () => {
    const response = await fetch(`${url}/account`, {
      headers: { ...auth, Origin: 'https://evil.example' },
    });
    expect(response.status).toBe(200);
    expect(response.headers.get('access-control-allow-origin')).toBeNull();
  });
});
```

The full file also tests wrong tokens, a valid non-browser client without `Origin`, and method restrictions.

Run the solution tests with the stage's local Vitest binary:

```sh
cd solutions/learning-path/01-web-and-network-foundations
../../../learning-path/01-web-and-network-foundations/node_modules/.bin/vitest run
```

Limitations: the tests prove loopback response behavior. A real browser's CORS enforcement, TLS configuration, and cookie behavior are not exercised here.

## Safety note

All servers bind to `127.0.0.1` and return dummy values. Do not expose them or connect them to real accounts or services.
