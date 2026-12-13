# Exercises — Stage 02

All exercises are local and use fake values. Do not use real accounts or credentials.

## Beginner — Recognize the issue

**Task:** In `../examples/vulnerable/src/validation.ts`, find the line that makes `register()` trust a network body without checking it.

**Expected behavior:** You can explain why a type assertion is not a runtime check.

**Acceptance criteria:**

- [ ] You identify `const input = body as CreateUserInput`.
- [ ] You explain that the assertion is erased at runtime.

**Hint 1:** What code runs when the assertion is compiled?
**Hint 2:** Which value decides whether `role` is `admin`?

## Intermediate — Fix and verify

**Task:** Write a Zod strict schema for a registration body with `email`, `displayName`, and a server-derived `role` of `'user'`. Use `z.infer` for the static type. Add tests for missing fields, wrong types, an extra field, and a client-supplied `admin` role.

**Expected behavior:** Invalid bodies throw; a valid body returns a typed value with `role: 'user'`.

**Acceptance criteria:**

- [ ] `npm test` passes with at least four rejection cases and one acceptance case.
- [ ] `npm run typecheck` passes under strict mode.
- [ ] You can explain why the type comes from the schema, not the reverse.

**Hint 1:** Compare with `../examples/secure/src/validation.ts` after trying your own version.
**Hint 2:** `z.literal('user').default('user')` prevents a client from choosing a role.

## Challenge — Fix an unvalidated request handler

**Task:** This fictional handler has several problems. Identify them, rank them, then produce a corrected version with tests.

```ts
function handleRequest(body: unknown) {
  const input = body as { email: string; role: 'user' | 'admin' };
  if (input.role === 'admin') grantAdmin(input.email);
  const settings = Object.assign({}, defaults, input.settings);
  return input;
}
```

**Expected behavior:** Only validated callers can affect settings; a client cannot grant itself admin; missing and extra fields are rejected.

**Acceptance criteria:**

- [ ] Each finding has a root cause and an impact.
- [ ] The corrected handler validates the body before any use.
- [ ] The admin decision is made by the server, not by a client field.
- [ ] Tests cover no role, a forged role, missing fields, extra fields, and a `__proto__` payload.

**Hint 1:** `Object.assign` copies a `__proto__` key from parsed JSON.
**Hint 2:** A schema can omit privileged fields entirely.

## Solutions

Complete worked answers with corrected code and tests are in [`solutions/learning-path/02-typescript-node-security/README.md`](../../../solutions/learning-path/02-typescript-node-security/README.md).
