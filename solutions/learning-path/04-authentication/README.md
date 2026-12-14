# Solutions — Stage 04

Complete worked answers for the [Stage 04 exercises](../../../learning-path/04-authentication/exercises/README.md). Every exercise is solved with working code and tests.

## Beginner — Recognize the issue

The vulnerable `register()` contains:

```ts
password: String(body.password ?? ''),
role: String(body.role ?? 'user'),
```

The first stores the password exactly as supplied, so a read leak exposes credentials. The second lets the caller assign privilege. Privileged fields must be derived on the server.

## Intermediate — Fix and verify

Full implementation: [`examples/secure/src/accounts.ts`](../../../learning-path/04-authentication/examples/secure/src/accounts.ts)
Full tests: [`examples/secure/tests/accounts.test.ts`](../../../learning-path/04-authentication/examples/secure/tests/accounts.test.ts)

Core of the fix:

```ts
const passwordHash = await bcrypt.hash(password, rounds);
users.set(email, { email, passwordHash, role: 'user' });
```

```ts
const valid = await bcrypt.compare(
  password,
  user?.passwordHash ?? DUMMY_HASH,
);
if (user === undefined || !valid) {
  failures.set(email, attempts + 1);
  return { ok: false, error: 'Invalid credentials' };
}
```

Reasoning: bcrypt is salted and deliberately slow; the server assigns the role; the same error is returned for all failures; a dummy hash comparison reduces the timing difference for unknown users. Tests prove hashed storage, server-assigned role, uniform errors, valid login, and attempt limits. They do not prove MFA, distributed rate limiting, or resistance to weak passwords.

## Challenge — Fix a broken reset flow

### Findings

| # | Finding | Root cause | Fix |
|---:|---|---|---|
| 1 | Predictable token | Token derived from email plus fixed suffix | Generate with `randomBytes` |
| 2 | No expiry | `forever: true` | Store an expiry timestamp and check it |
| 3 | Reusable token | No single-use marker | Mark used after first success |
| 4 | Account enumeration | Different response for unknown user | Return the same `{ ok: true }` for every email |
| 5 | Plain token stored | Token kept directly in memory | Store only a SHA-256 hash of the token |

Finding 1 matters most: anyone can derive the token for any known email. Finding 4 enables target discovery.

### Complete corrected implementation

File: [`src/safeReset.ts`](src/safeReset.ts)

```ts
import { createHash, randomBytes } from 'node:crypto';

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function createResetService(options: {
  ttlMs?: number;
  now?: () => number;
} = {}) {
  const ttlMs = options.ttlMs ?? 60 * 60 * 1000;
  const now = options.now ?? Date.now;
  const accounts = new Set(['user@example.test', 'admin@example.test']);
  const resets = new Map<string, {
    tokenHash: string;
    expiresAt: number;
    used: boolean;
  }>();

  function requestReset(email: string) {
    if (!accounts.has(email)) return { ok: true } as const;
    const token = randomBytes(24).toString('hex');
    resets.set(email, {
      tokenHash: hashToken(token),
      expiresAt: now() + ttlMs,
      used: false,
    });
    return { ok: true as const, token };
  }

  function completeReset(email: string, token: string) {
    const record = resets.get(email);
    if (record === undefined || record.used) return { ok: false };
    if (now() > record.expiresAt) return { ok: false };
    if (hashToken(token) !== record.tokenHash) return { ok: false };
    record.used = true;
    return { ok: true };
  }

  return { requestReset, completeReset };
}
```

The full file also exposes `readResets()` for verification.

### Tests that verify the fix

File: [`tests/safeReset.test.ts`](tests/safeReset.test.ts)

```ts
import { describe, expect, it } from 'vitest';
import { createResetService } from '../src/safeReset.js';

describe('Stage 04 challenge solution', () => {
  it('does not reveal whether an email exists', () => {
    const service = createResetService();
    expect(service.requestReset('nobody@example.test')).toEqual({ ok: true });
    expect(service.requestReset('user@example.test').token).toBeDefined();
  });

  it('allows one use and rejects replay', () => {
    const service = createResetService();
    const { token } = service.requestReset('user@example.test');
    expect(service.completeReset('user@example.test', token ?? '')).toEqual({ ok: true });
    expect(service.completeReset('user@example.test', token ?? '')).toEqual({ ok: false });
  });

  it('rejects an expired token', () => {
    let time = 1_000_000;
    const service = createResetService({ now: () => time, ttlMs: 1000 });
    const { token } = service.requestReset('user@example.test');
    time += 1001;
    expect(service.completeReset('user@example.test', token ?? '')).toEqual({ ok: false });
  });
});
```

The full test file also checks that only a hash is stored.

Run with the solution's pinned toolchain:

```sh
cd solutions/learning-path/04-authentication
npm install
npm test
npm run typecheck
```

Limitations: the service is in-memory, does not email tokens, and does not implement MFA or persistent storage.

## Safety note

All values are fake. Do not use real accounts, credentials, or email services.
