# Exercises — Stage 01

All exercises use loopback servers and fake data. Do not target any external system.

## Beginner — Recognize the issue

**Task:** In `../examples/vulnerable/src/server.ts`, find the condition that lets a request with no `Origin` header through.

**Expected behavior:** You can explain why the absence of a browser header does not make a request safe.

**Acceptance criteria:**

- [ ] You identify `if (origin !== undefined && origin !== ALLOWED_ORIGIN)`.
- [ ] You explain that a command-line client does not send `Origin`.

**Hint 1:** Look at what happens when `origin` is `undefined`.
**Hint 2:** Which clients send `Origin` automatically?

## Intermediate — Fix and verify

**Task:** Add a server-side credential check to a copy of the vulnerable server so that every `/report` request must present `Authorization: Bearer <dummy-token>`. Keep the CORS header for an allowed origin, and add `Vary: Origin`. Add tests for missing token, wrong token, and a valid token without any `Origin`.

**Expected behavior:** Only authenticated callers receive data; browser script reads remain limited to the allowed origin.

**Acceptance criteria:**

- [ ] A request with no token returns 401 regardless of `Origin`.
- [ ] A valid token returns 200 even when `Origin` is absent.
- [ ] `Vary: Origin` is present when a CORS header is set.
- [ ] `npm test` and `npm run typecheck` succeed.

**Hint 1:** Compare with `../examples/secure/src/server.ts` only after trying your own version.
**Hint 2:** The check must not depend on a browser-supplied header.

## Challenge — Fix a credentialed CORS handler

**Task:** This fictional handler has several security problems. Identify them, rank them, then produce a corrected version and tests.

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

**Expected behavior:** Unauthenticated callers are rejected; an allowed browser origin can read the response; the wildcard is not combined with credentials.

**Acceptance criteria:**

- [ ] Each finding has a root cause and an impact.
- [ ] The corrected version authenticates the caller independently of `Origin`.
- [ ] The corrected version uses an explicit allowed origin with credentials.
- [ ] Tests cover no credentials, wrong credentials, allowed origin, and disallowed origin.

**Hint 1:** Browsers reject `Access-Control-Allow-Origin: *` for credentialed requests.
**Hint 2:** `Origin` is a claim from the client, not a credential.

## Solutions

Complete worked answers, including corrected code and tests, are in [`solutions/learning-path/01-web-and-network-foundations/README.md`](../../../solutions/learning-path/01-web-and-network-foundations/README.md).
