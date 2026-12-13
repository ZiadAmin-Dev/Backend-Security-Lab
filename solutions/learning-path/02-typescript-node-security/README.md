# Solutions — Stage 02

Complete worked answers for the [Stage 02 exercises](../../../learning-path/02-typescript-node-security/exercises/README.md). Every exercise is solved with working code and tests, not only described.

## Beginner — Recognize the issue

The line is:

```ts
const input = body as CreateUserInput;
```

A type assertion is erased during compilation. It tells the compiler what to assume; it emits no runtime check. `body` can still be `{}`, contain `role: 'admin'`, or hold a number where a string is expected. Use `unknown` at boundaries and validate with a schema.

## Intermediate — Fix and verify

Full implementation: [`examples/secure/src/validation.ts`](../../../learning-path/02-typescript-node-security/examples/secure/src/validation.ts)
Full tests: [`examples/secure/tests/validation.test.ts`](../../../learning-path/02-typescript-node-security/examples/secure/tests/validation.test.ts)

```ts
import { z } from 'zod';

export const createUserSchema = z.strictObject({
  email: z.string().email(),
  role: z.literal('user').default('user'),
  displayName: z.string().min(1).max(50),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;

export function register(body: unknown): CreateUserInput {
  return createUserSchema.parse(body);
}
```

Reasoning:

- `strictObject` rejects unknown keys, so a client cannot smuggle in `internal: true` or `__proto__`.
- `z.literal('user').default('user')` means no client-supplied role is accepted; ordinary registration always yields `user`.
- `z.infer` derives the static type from the schema, so the type cannot drift from the runtime check.
- `.parse()` throws a `ZodError` with details; callers can use `.safeParse()` if they prefer a result object.

Tests prove acceptance of a valid body and rejection of missing fields, wrong types, malformed emails, admin roles, extra fields, and a `__proto__` payload. `npm run typecheck` passes under strict mode with `noUncheckedIndexedAccess`.

Limitations: validation is not authentication or authorization. Request size limits and identity checks belong to later stages.

## Challenge — Fix an unvalidated request handler

Original snippet:

```ts
function handleRequest(body: unknown) {
  const input = body as { email: string; role: 'user' | 'admin' };
  if (input.role === 'admin') grantAdmin(input.email);
  const settings = Object.assign({}, defaults, input.settings);
  return input;
}
```

### Findings and fixes

| # | Finding | Root cause | Impact | Fix |
|---:|---|---|---|---|
| 1 | Client chooses `admin` | `as` cast plus a client-controlled role field | Privilege escalation | Remove the role field; decide privilege server-side |
| 2 | No runtime validation | Assertion treated as validation | Missing/wrong-typed values reach logic | Parse with a strict Zod schema |
| 3 | Unsafe settings merge | `Object.assign` copies `__proto__` from parsed JSON | Prototype pollution | Use a strict schema and an allowlist into a null-prototype object |
| 4 | No error boundary | Invalid input produces silent bad state | Unpredictable behavior | Throw `ZodError` before any side effect |

Finding 1 matters most because it changes what the caller can do. Finding 3 affects many objects at once and is hard to trace.

### Complete corrected implementation

File: [`src/validatedHandler.ts`](src/validatedHandler.ts)

```ts
import { z } from 'zod';

const requestSchema = z.strictObject({
  email: z.string().email(),
  displayName: z.string().min(1).max(50),
  theme: z.enum(['light', 'dark']).optional(),
});

export type ValidatedRequest = z.infer<typeof requestSchema>;

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function handleRequest(body: unknown): ValidatedRequest {
  // Reject special keys explicitly; do not rely on library internals.
  if (body !== null && typeof body === 'object' && !Array.isArray(body)) {
    for (const key of Object.keys(body)) {
      if (UNSAFE_KEYS.has(key)) {
        throw new Error(`Unsafe key rejected: ${key}`);
      }
    }
  }

  // No `role` field exists, so a client cannot choose privilege.
  return requestSchema.parse(body);
}

export function safeSettings(
  input: ValidatedRequest,
): Record<string, unknown> {
  const result: Record<string, unknown> = Object.create(
    null,
  ) as Record<string, unknown>;
  if (input.theme !== undefined) {
    result.theme = input.theme;
  }
  return result;
}
```

The schema runs before any use of the body, privileged fields are absent, and settings are copied from an allowlist into an object with no prototype.

### Tests that verify the fix

File: [`tests/validatedHandler.test.ts`](tests/validatedHandler.test.ts)

```ts
import { afterEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { handleRequest, safeSettings } from '../src/validatedHandler.js';

describe('Stage 02 challenge solution', () => {
  afterEach(() => {
    delete (Object.prototype as Record<string, unknown>)['polluted'];
  });

  it('accepts a valid body and grants no client-selected privilege', () => {
    const result = handleRequest({
      email: 'a@example.com',
      displayName: 'Lab User',
      theme: 'dark',
    });
    expect(result).not.toHaveProperty('role');
  });

  it('rejects a forged admin role', () => {
    expect(() =>
      handleRequest({ email: 'a@example.com', role: 'admin' }),
    ).toThrow(z.ZodError);
  });

  it('rejects a prototype-pollution payload without polluting Object.prototype', () => {
    const payload = JSON.parse(
      '{"email":"a@example.com","displayName":"Lab","__proto__":{"polluted":true}}',
    ) as Record<string, unknown>;
    expect(() => handleRequest(payload)).toThrow(/Unsafe key rejected/);
    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
  });

  it('copies only allowed settings into a null-prototype object', () => {
    const input = handleRequest({
      email: 'a@example.com',
      displayName: 'Lab',
      theme: 'light',
    });
    const settings = safeSettings(input);
    expect(Object.getPrototypeOf(settings)).toBeNull();
  });
});
```

The full file also tests missing and unexpected fields.

The solution has its own pinned toolchain so it does not resolve a different Zod version from a surrounding directory:

```sh
cd solutions/learning-path/02-typescript-node-security
npm install
npm test
npm run typecheck
```

Limitations: the tests prove function behavior, not that a real HTTP layer calls the validator. Authentication, authorization, and request size limits are later stages.

## Safety note

All values are dummy values. The pollution tests clean up after themselves. Do not reuse this code against real systems.
