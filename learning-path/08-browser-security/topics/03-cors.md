# 03 — CORS misconfiguration

## 1. The Problem

An API returns account details. A developer adds `Access-Control-Allow-Origin: *` and `Access-Control-Allow-Credentials: true` so a frontend on another domain can call it. That combination is invalid in browsers — and a "fix" that reflects whatever `Origin` arrives makes any attacker's site an authorised reader of a victim's data.

The request still reached the server in both cases. Only the browser's *read* was affected.

## 2. The Concept

CORS is a browser-enforced policy. It answers one question: *may JavaScript on this origin read that response?*

- **Simple requests** (GET/HEAD/POST with a few safe headers and content types) are sent without preflight. The response still needs `Access-Control-Allow-Origin` before script can read it.
- **Preflighted requests** send `OPTIONS` first with `Access-Control-Request-Method` and `-Headers`. The server answers with allowed methods, headers and origins.
- **Credentialed requests** need an explicit origin in `Access-Control-Allow-Origin` plus `Access-Control-Allow-Credentials: true`. `*` is rejected.
- **`Vary: Origin`** must accompany a dynamically chosen origin, or a shared cache may serve one origin's response to another.
- **CORS is not authorization.** `curl`, server-side clients and bots ignore CORS entirely. The server must authorize the action and the data for every client.

Accepting any subdomain via a regex is risky: an attacker who takes over a subdomain can then read authenticated responses.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureCors.ts`](../examples/vulnerable/src/insecureCors.ts):

```ts
if (origin !== undefined) headers['Access-Control-Allow-Origin'] = origin;
return { ...headers, 'Access-Control-Allow-Credentials': 'true' };
```

Why it fails: reflection plus credentials equals "any site may read authenticated data". No `Vary` means caches can mix responses.

## 4. Secure Solution

[`examples/secure/src/cors.ts`](../examples/secure/src/cors.ts):

```ts
if (origin === undefined || !allowedOrigins.includes(origin)) return result;
result['Access-Control-Allow-Origin'] = credentials ? origin : '*';
result['Vary'] = 'Origin';
```

- Unknown origin gets no CORS headers at all. The server still makes its own decision.
- With credentials, the exact allowlisted origin is returned; `*` is never combined with credentials.
- Preflight reflects only known header names, not a wildcard.
- `browserWouldRead` models the browser decision, and `nonBrowserClientSeesBody` makes the uncomfortable truth explicit: CORS never protected the server.

## 5. Verification

[`examples/secure/tests/cors.test.ts`](../examples/secure/tests/cors.test.ts) proves explicit origins, `Vary`, unknown-origin refusal, wildcard rejection with credentials, header filtering and the non-browser client case. The vulnerable tests show reflection succeeding.

**Key takeaways:** CORS is a read policy for browsers; allowlist exact origins; never combine `*` with credentials; add `Vary: Origin`; authorize on the server regardless. Stage 01 introduced origins and preflight; this stage connects them to real risk.

Diagram: [03 — CORS](../diagrams/03-cors.md). Sources: [MDN CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) (last modified 28 Oct 2026), [OWASP CORS Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/CORS_Security_Cheat_Sheet.html).
