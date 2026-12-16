# Exercises — Stage 05

All exercises are local, use fake values, and never contact a real identity provider.

## Beginner — Recognize the issue

**Task:** In `../examples/vulnerable/src/insecureTokens.ts`, find why a caller can change `sub` from `user-1` to `admin`.

**Expected behavior:** You can explain that Base64url encoding is reversible and no signature is checked.

**Acceptance criteria:**

- [ ] You identify `decodeToken` as the trust point.
- [ ] You explain the difference between encoding and signing.

## Intermediate — Fix and verify

**Task:** Using `jose`, sign a token with `iss`, `aud`, `exp`, `typ` and a `kid`, then verify it with an algorithm allowlist and a key looked up from a mock key ring.

**Expected behavior:** alg `none`, unknown `kid`, wrong audience, expired tokens, and wrong token type are all rejected.

**Acceptance criteria:**

- [ ] A test rejects a forged header without a signature.
- [ ] A test proves key rotation keeps old tokens valid while new tokens use a new `kid`.
- [ ] `npm test` and `npm run typecheck` pass.

**Hint 1:** Compare with `../examples/secure/src/jwt.ts` only after trying your own version.
**Hint 2:** The header selects a key; it must not decide which algorithms are acceptable.

## Challenge — Repair a broken OAuth callback

**Task:** A client accepts any `redirect_uri` containing `example.test`, treats `state` as optional, exchanges the same code twice, and puts its API key in a query string. Identify the findings, rank them, then write a corrected handler with tests.

**Acceptance criteria:**

- [ ] Redirect URIs are matched exactly against registered values.
- [ ] `state` is required and bound to the browser session.
- [ ] The authorization code is single use and PKCE is verified.
- [ ] The API key never appears in a URL or log.
- [ ] Tests cover a wrong redirect, missing state, code replay, and key exposure.

**Hint 1:** A substring check is not an allowlist.
**Hint 2:** Query strings are recorded in places you do not control.

## Solutions

Complete worked answers with code and tests are in [`solutions/learning-path/05-sessions-and-tokens/README.md`](../../../solutions/learning-path/05-sessions-and-tokens/README.md).
