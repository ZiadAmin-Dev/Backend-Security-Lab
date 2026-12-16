# Solutions — Stage 08

Complete worked answers for the [Stage 08 exercises](../../../learning-path/08-browser-security/exercises/README.md).

## Beginner — Recognize the issue

In `insecureCors.ts`, the Origin header is echoed back with credentials allowed:

```ts
if (origin !== undefined) headers['Access-Control-Allow-Origin'] = origin;
```

That turns any attacker-controlled origin into an authorised reader of authenticated responses. CORS is enforced by the *browser*: it decides whether script may read the response. It does not decide whether the server should have handled the request at all. That is why a denied browser read is not a denied action.

## Intermediate — Fix and verify

Full implementation: [`examples/secure/src/csrf.ts`](../../../learning-path/08-browser-security/examples/secure/src/csrf.ts)
Full tests: [`examples/secure/tests/csrf.test.ts`](../../../learning-path/08-browser-security/examples/secure/tests/csrf.test.ts)

Core of the fix:

```ts
const a = Buffer.from(submitted, 'hex');
const b = Buffer.from(expected, 'hex');
return a.length === b.length && timingSafeEqual(a, b);
```

The token is bound to the session, compared in constant time, and read from a header or form field — never from the cookie alone. The tests cover a token from another session, forged tokens, missing tokens, exact origin checks, Fetch Metadata and the rule that GET must not change state. They do not prove behaviour in a real browser or with real cookies.

## Challenge — Repair the browser-facing endpoint

### Findings

| # | Finding | Root cause | Fix |
|---:|---|---|---|
| 1 | Name becomes markup | Value placed into HTML without encoding | HTML-encode at output |
| 2 | State change needs no proof of intent | No CSRF token, origin or Fetch Metadata check | Require all three on unsafe methods |
| 3 | Any origin reads credentialed responses | Origin reflected with credentials | Allowlist, explicit origin, `Vary: Origin` |
| 4 | CSP allows inline script and eval | `'unsafe-inline'`, `'unsafe-eval'` | Nonce-based strict CSP |
| 5 | Page can be framed and content sniffed | Obsolete `ALLOW-FROM`, no `nosniff` | `DENY`, nosniff, correct Content-Type |
| 6 | Redirect follows a raw URL | Prefix check on attacker text | Map a key to a fixed target |
| 7 | Token in script-readable storage | localStorage | Memory for access, HttpOnly cookie for refresh |

Finding 2 and 3 matter most: they let an attacker act as the user and read the result. Finding 1 is the classic route to both.

### Complete corrected implementation

File: [`src/secureBrowserEndpoint.ts`](src/secureBrowserEndpoint.ts)

One gate handles every unsafe method:

```ts
return verifyToken(request.csrfToken, request.sessionId)
  && request.fetchSite === 'same-origin'
  && request.origin !== undefined
  && allowedOrigins.includes(request.origin);
```

No single signal is trusted alone. The response carries a nonce-based CSP, nosniff, DENY framing, HSTS, an explicit CORS origin with `Vary`, and JSON in a greeting where the name is HTML-encoded. Redirects use a key lookup; the token is never in the response body.

### Tests that verify the fix

File: [`tests/secureBrowserEndpoint.test.ts`](tests/secureBrowserEndpoint.test.ts)

```ts
it('refuses a forged or cross-site state change', () => {
  expect(endpoint.handle({ ...good, csrfToken: undefined }).status).toBe(403);
  expect(endpoint.handle({ ...good, fetchSite: 'cross-site' }).status).toBe(403);
  expect(endpoint.handle({ ...good, origin: 'https://evil.test' }).status).toBe(403);
});
```

The other tests cover encoded output, secret-free bodies, strict headers, key-based redirects and safe GETs.

### Verification actually performed

```sh
cd solutions/learning-path/08-browser-security
../../../learning-path/08-browser-security/node_modules/.bin/vitest.cmd run
```

Result: **1 test file passed, 6 tests passed** with Vitest 3.2.7. The stage suite was run separately: **15 files, 50 tests passed**, and `tsc --noEmit` produced no errors.

### Limitations and residual risk

No real browser, cookie jar, CSP engine or network service is involved. Browser decisions are modelled as pure functions: they show what the browser would decide, not that a specific browser version implements it that way. A real deployment also needs cookie attributes on the actual `Set-Cookie`, a maintained HTML sanitizer for user-authored markup, a per-response nonce in real templates, and CSRF protection that survives XSS — because XSS defeats every CSRF token.

## Safety note

All origins, sessions, tokens and names are fake. Never point these examples at a real browser session or service.
