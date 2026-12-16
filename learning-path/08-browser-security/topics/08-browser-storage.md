# 08 — Browser storage risks

## 1. The Problem

A developer puts the access token in `localStorage` so the SPA can attach it to requests. One XSS payload later, the token is posted to an attacker's server — and keeps working after the user closes the tab. Moving it to a cookie "fixes" the theft but reintroduces CSRF, because the browser now sends it automatically.

There is no perfect storage place. There is only a clear-eyed choice about which risk you are accepting.

## 2. The Concept

- **localStorage / sessionStorage** are readable by page script. XSS can read, change and exfiltrate anything in them. They are fine for non-secret preferences like a theme.
- **Memory** (a variable in the running page) is not readable by other scripts and disappears on reload. Short-lived access tokens fit here; the cost is re-authentication or a refresh on reload.
- **HttpOnly cookies** hide a value from script, but the browser sends them automatically. SameSite and CSRF tokens address that separate problem (Stage 05 and topic 02).
- **Long-lived refresh tokens** should not sit where script can read them. A cookie with `Secure`, `HttpOnly`, `SameSite=Lax/Strict` and host-only scope is the usual choice.
- **Cookie scope** matters: `Domain=.example.com` shares the cookie with every subdomain. A compromised subdomain can then read or influence it.

XSS defeats CSRF protections because it can read a token from the page and include it. Storage decisions and XSS defense are linked, not independent.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureStorage.ts`](../examples/vulnerable/src/insecureStorage.ts):

```ts
store.set('lab_access_token', token); // script-readable
return `session=${value}; Domain=.example.test; SameSite=None; Path=/`;
```

Why it fails: the token stays available to page script; the cookie is shared with subdomains, lacks `Secure` and `HttpOnly`, and uses `SameSite=None` without `Secure`.

## 4. Secure Solution

[`examples/secure/src/browserStorage.ts`](../examples/secure/src/browserStorage.ts):

```ts
case 'accessToken':  return { kind: 'memory', ... };
case 'refreshToken': return { kind: 'httpOnlyCookie', ... };
case 'theme':        return { kind: 'localStorage', ... };
```

- `scriptCanRead` makes the link to XSS explicit: anything in localStorage or sessionStorage can be stolen by injected script.
- `cookieIsHardened` requires `HttpOnly`, `Secure`, `SameSite=Lax|Strict` and no `Domain` — host-only.
- The module records *why* each choice was made, because a future reader must be able to revisit the trade-off.

## 5. Verification

[`examples/secure/tests/browserStorage.test.ts`](../examples/secure/tests/browserStorage.test.ts) checks that secrets avoid script-readable storage, preferences may use localStorage, and a cookie needs the full set of flags. The vulnerable tests show the token being read and the cookie's missing protections.

**Key takeaways:** assume XSS can read anything script can read; keep secrets out of localStorage; use memory for short-lived access and a hardened HttpOnly cookie for refresh; pair cookies with CSRF defenses. Stage 05 covered the cookie and token lifecycle in depth.

Diagram: [08 — Storage](../diagrams/08-storage.md). Sources: [OWASP XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html), [MDN Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie).
