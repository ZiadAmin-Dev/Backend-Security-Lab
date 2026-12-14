# Exercises — Stage 04

All exercises use fake users, dummy credentials, and local modules only.

## Beginner — Recognize the issue

**Task:** In `../examples/vulnerable/src/accounts.ts`, find the line that stores a password in plain text and the line that lets the client choose a role.

**Expected behavior:** You can explain why both are security failures.

**Acceptance criteria:**

- [ ] You identify `password: String(body.password ?? '')` and `role: String(body.role ?? 'user')`.
- [ ] You explain that storage compromise exposes credentials and that clients must not assign privilege.

**Hint 1:** Look at the `UserRecord` created in `register()`.
**Hint 2:** Who should decide the value of `role`?

## Intermediate — Fix and verify

**Task:** In a copy of the vulnerable module, replace plain-text storage with bcrypt hashing, remove the client-supplied role, and return the same error for unknown users and wrong passwords. Add tests for each change.

**Expected behavior:** Stored values are bcrypt hashes; role is always `user`; login errors are identical.

**Acceptance criteria:**

- [ ] A test proves the stored value is not the original password.
- [ ] A test proves a client-supplied `admin` role is ignored.
- [ ] A test proves error messages do not reveal account existence.
- [ ] `npm test` and `npm run typecheck` pass.

**Hint 1:** Compare with `../examples/secure/src/accounts.ts` only after trying your own version.
**Hint 2:** Use a library comparison function, not string equality.

## Challenge — Fix a broken reset flow

**Task:** This fictional reset handler has several problems. Identify them, rank them, then produce a corrected version with tests.

```ts
function requestReset(email: string) {
  const token = `reset-${email}-1234`;
  resets.set(email, { token, forever: true });
  return users.has(email) ? { ok: true, token } : { ok: false, error: 'no such user' };
}
```

**Expected behavior:** Unknown emails get the same response as known ones; tokens are random, hashed at rest, expiring, and single use.

**Acceptance criteria:**

- [ ] Each finding names a root cause and impact.
- [ ] The corrected code uses a random token and stores only a hash of it.
- [ ] The corrected code enforces expiry and single use.
- [ ] Tests cover unknown email, replay, and expiry.

**Hint 1:** A predictable token is a credential an attacker can derive.
**Hint 2:** A reset response that differs by account existence enables enumeration.

## Solutions

Complete worked answers with code and tests are in [`solutions/learning-path/04-authentication/README.md`](../../../solutions/learning-path/04-authentication/README.md).
