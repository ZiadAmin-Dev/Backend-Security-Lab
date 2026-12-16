# 05 — OAuth 2.0 and PKCE

## 1. The Problem

A user clicks "Log in with Example" on your app. Your app sends them to Example's authorization server, which redirects back with a code. Your app exchanges the code for a token.

Now imagine the redirect URI is matched with a loose rule like "anything containing `example.test`". An attacker registers a subdomain or crafts a URL that passes that check, and the code lands with them instead of your app. They exchange it and gain the user's access.

Or imagine `state` is optional. The attacker starts a flow in their own browser, then tricks the victim's browser into completing it. The victim's session now holds the attacker's account — a login CSRF.

## 2. The Concept

OAuth 2.0 is an **authorization** framework. It answers "may this app access this resource?", not "who is the user?" (that is OIDC, note 06). Four roles:

- **Resource owner** — the user who owns the data.
- **Client** — the app asking for access.
- **Authorization server** — logs the user in and issues codes and tokens.
- **Resource server** — the API that accepts tokens.

The **authorization code flow** keeps tokens out of the browser URL: the browser carries only a short-lived code; the client exchanges it server-to-server. Three bindings make it safe:

- **Exact redirect URI matching** — the code goes only to a pre-registered address.
- **`state`** — an unguessable value tied to the browser session, returned in the callback.
- **PKCE** — Proof Key for Code Exchange. The client keeps a secret `code_verifier`, sends only its hash (`code_challenge`, S256), and proves possession at exchange time.

Without these, a code is a bearer credential floating through the browser.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureOAuth.ts`](../examples/vulnerable/src/insecureOAuth.ts):

```ts
if (!redirectUri.includes('example.test')) throw new Error('Bad redirect');
const code = 'fixed-code-1234';
codes.set(code, redirectUri);
return { code, redirect: redirectUri, ...(state === undefined ? {} : { state }) };
```

Why it fails:

- `includes` is not an allowlist. `https://attacker.test/?next=https://client.example.test/cb` passes.
- The code is fixed and guessable, and never burned.
- `state` is optional, so the callback cannot be bound to the browser that started the flow.
- There is no PKCE, so any client with the code can exchange it.

Exploitation: craft a callback URL that passes the substring check, collect the code, exchange it repeatedly for access tokens.

## 4. Secure Solution

[`examples/secure/src/oauth.ts`](../examples/secure/src/oauth.ts):

```ts
if (!client.redirectUris.includes(input.redirectUri)) {
  throw new Error('Redirect URI not registered');
}
if (input.state.length < 16) throw new Error('State is missing or too short');

const computed = createHash('sha256').update(input.codeVerifier).digest('base64url');
if (computed !== record.codeChallenge) throw new Error('PKCE verification failed');
record.used = true;
```

What each check does:

- The array `includes` against **exact registered strings** stops pattern tricks. RFC 9700 requires exact matching, with one narrow localhost port exception for native apps.
- A sufficiently long `state` binds the callback to the session. The client stores it and compares it on return.
- PKCE S256 means the verifier never travels in the authorization request. Even if the code is stolen, the attacker cannot exchange it without the verifier.
- `record.used = true` burns the code before tokens are issued, so replay fails.
- `assertIssuer` compares the issuer stored at flow start with the one in the response, defeating a **mix-up attack** where a client talks to two authorization servers.

## 5. Verification

[`examples/secure/tests/oauth.test.ts`](../examples/secure/tests/oauth.test.ts) proves: a non-registered redirect is rejected, missing `state` is rejected, a wrong PKCE verifier is rejected, a successful exchange burns the code, and an issuer mismatch is detected.

**Key takeaways:** OAuth is authorization, not authentication; exact redirects, required `state`, PKCE and single-use codes are the core bindings; implicit and resource-owner password grants are deprecated by RFC 9700; scope and consent minimization are part of the design.

Diagram: [05 — OAuth](../diagrams/05-oauth.md). Sources: [RFC 6749](https://www.rfc-editor.org/rfc/rfc6749), [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700).
