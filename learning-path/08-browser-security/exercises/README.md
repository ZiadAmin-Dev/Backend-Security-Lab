# Exercises — Stage 08

All exercises are local, use fake values, and contact no browser, service or external origin.

## Beginner — Recognize the issue

**Task:** In `../examples/vulnerable/src/insecureCors.ts`, find why reflecting the `Origin` header breaks a credentialed API. Then explain why adding `Access-Control-Allow-Origin: *` would not help.

**Expected behavior:** You can say that CORS is a browser read decision, not server authorization, and that credentials require an explicit origin.

**Acceptance criteria:**

- [ ] You identify reflection as the flaw.
- [ ] You explain why a non-browser client is unaffected by CORS.

## Intermediate — Fix and verify

**Task:** Write a CSRF guard that issues a session-bound token, verifies it with a constant-time comparison, and refuses state-changing requests when the token is missing or belongs to another session. Add an exact origin check. Test a forged token, a cross-session token and a lookalike origin.

**Expected behavior:** Only a request with the right token for the right session from the right origin is allowed.

**Acceptance criteria:**

- [ ] A token from another session is refused.
- [ ] A lookalike origin such as `good.example.evil.test` is refused.
- [ ] `npm test` and `npm run typecheck` pass.

**Hint 1:** Compare with `../examples/secure/src/csrf.ts` only after trying your own version.
**Hint 2:** A normal string comparison leaks how many characters matched — use a constant-time one.

## Challenge — Repair the browser-facing endpoint

**Task:** A POST endpoint takes `{ method, sessionId, origin, fetchSite, csrfToken, displayName, nextKey }`. It skips CSRF checks, echoes any Origin with credentials, pastes the name into HTML, uses `unsafe-inline`, serves `text/html`, allows framing, and redirects to a raw URL. Identify the findings, rank them, then write a corrected handler with tests. It must:

- require a session-bound token plus exact origin and Fetch Metadata agreement for state changes;
- HTML-encode the name at output and keep tokens out of the response body;
- send a nonce-based strict CSP, `nosniff`, `DENY` framing and the correct Content-Type;
- allowlist CORS origins with `Vary: Origin`;
- map the redirect key to a fixed target.

**Acceptance criteria:**

- [ ] Forged, missing, cross-site and cross-session requests are refused.
- [ ] A hostile name renders as text; the token never appears in the body.
- [ ] CSP has no `unsafe-inline`; framing and sniffing headers are set.
- [ ] Redirects use key lookup; an unknown key yields no destination.
- [ ] Tests cover every bullet and `npm test` passes.

**Hint 1:** XSS defeats CSRF tokens, so fix the rendering and the intent check together.
**Hint 2:** CORS affects only the browser's read — the server must authorize independently.

## Solutions

Complete worked answers with code and tests are in [`solutions/learning-path/08-browser-security/README.md`](../../../solutions/learning-path/08-browser-security/README.md).
