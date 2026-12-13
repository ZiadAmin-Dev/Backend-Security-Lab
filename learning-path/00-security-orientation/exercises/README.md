# Exercises — Stage 00

These exercises use the local lab only. Do not use real credentials, real accounts, or any system you do not own or have explicit authorization to test.

## Beginner — Recognize the issue

**Task:** Open `../examples/vulnerable/src/labConfig.ts` and find the line that makes the insecure default possible.

**Expected behavior:** You can name the host default and explain why it matters.

**Acceptance criteria:**

- [ ] You identify `host: env.LAB_HOST ?? '0.0.0.0'`.
- [ ] You explain that `0.0.0.0` means all interfaces, not localhost.

**Hint 1:** Look at the `??` operator.
**Hint 2:** Which value is used when the environment variable is missing?

## Intermediate — Fix and verify

**Task:** In a copy of the vulnerable module, change the default host to `127.0.0.1` and add a check that rejects any host other than `127.0.0.1` or `localhost`. Add a test for a rejected host.

**Expected behavior:** A missing `LAB_HOST` yields `127.0.0.1`; `LAB_HOST=192.168.1.10` throws an error.

**Acceptance criteria:**

- [ ] Your new test fails against the vulnerable module and passes against your change.
- [ ] `npm test` and `npm run typecheck` both succeed.
- [ ] You can explain why the allowlist is checked before any server could listen.

**Hint 1:** Compare with `../examples/secure/src/labConfig.ts` only after you have tried your own version.
**Hint 2:** A `Set` of allowed strings is enough for this exercise.

## Challenge — Security review of a setup script

**Task:** Review this fictional snippet and list at least three security problems, then rank them by impact:

```ts
const host = process.env.HOST ?? '0.0.0.0';
const port = Number(process.env.PORT);
const debug = process.env.DEBUG !== 'false';
console.log('starting', host, port, process.env.API_TOKEN);
```

**Expected behavior:** You identify the insecure default, unvalidated port, debug-on-by-default, and secret written to output. You explain the impact of each and how to verify a fix.

**Acceptance criteria:**

- [ ] Each finding has a root cause, not just a name.
- [ ] You state which finding matters most and why.
- [ ] You describe a local test for each fix.

**Hint 1:** Think about what happens when every environment variable is absent.
**Hint 2:** Consider who can read console output.

## Solutions

Reference answers are in [`solutions/learning-path/00-security-orientation/README.md`](../../../solutions/learning-path/00-security-orientation/README.md).
