# 06 — Clickjacking

## 1. The Problem

An attacker loads your account settings page in a transparent iframe over a game. The "click here to win" button sits exactly over your "delete account" control. The user really clicks, the browser really sends their cookies, and the server sees a legitimate authenticated request. Nothing about the request looked forged.

## 2. The Concept

Clickjacking (UI redress) makes the user interact with a different interface than the one they think they are using. The browser sends credentials because the request is genuinely from the victim's page.

Defenses, in order of reliability:

- **CSP `frame-ancestors 'none'`** — the browser refuses to render the page in a frame. This is the modern control.
- **`X-Frame-Options: DENY`** — the widely supported backup. `ALLOW-FROM` is obsolete; meta tags do not work for either header.
- **SameSite cookies** withhold credentials from many cross-site iframe requests. Helpful, but it does not stop framing and does nothing for unauthenticated attacks.
- **Frame-buster JavaScript** is not reliable: double framing, sandboxed iframes and disabled script defeat it.
- **Server-side transaction authorization** for sensitive actions. Framing defenses do not stop DoubleClickjacking in a top-level window — a real confirmation of the action's details must be checked on the server.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureCsp.ts`](../examples/vulnerable/src/insecureCsp.ts) and [`examples/vulnerable/src/insecureHeaders.ts`](../examples/vulnerable/src/insecureHeaders.ts):

```ts
return '<meta http-equiv="X-Frame-Options" content="DENY">';
'X-Frame-Options': 'ALLOW-FROM https://friend.test',
```

Why it fails: the meta tag is ignored for framing, and `ALLOW-FROM` no longer works. The page can be framed by anyone.

## 4. Secure Solution

[`examples/secure/src/framing.ts`](../examples/secure/src/framing.ts):

```ts
if (config.frameAncestors === 'none' || config.xFrameOptions === 'DENY') return false;
```

- Either header can refuse framing; set both for coverage across browser versions.
- `sufficientDefense` records the uncomfortable truth: frame-busters and SameSite are not enough on their own.
- `requiresTransactionAuthorization` makes delete and transfer actions require a real server-side review, because a top-level window cannot be un-framed.
- `sameSiteWithholdsOnCrossSiteIframe` is a cookie layer only — a same-site sibling subdomain is still a different origin.

## 5. Verification

[`examples/secure/tests/framing.test.ts`](../examples/secure/tests/framing.test.ts) checks framing refusal, the weakness of scripts and SameSite, and the transaction-authorization rule. The vulnerable tests show the meta tag and obsolete directive.

**Key takeaways:** `frame-ancestors` plus `X-Frame-Options`; do not trust frame-busters; SameSite is a cookie layer, not a framing control; sensitive actions need server-side confirmation.

Diagram: [06 — Clickjacking](../diagrams/06-clickjacking.md). Sources: [OWASP Clickjacking Defense Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html), [MDN CSP frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors).
