# 07 — WebSocket security

## 1. The Problem

A victim logs in, then visits a malicious page. That page opens a WebSocket to the victim's app; the browser attaches the session cookie. If the server checks only the cookie, the attacker now has a live authenticated connection. A connection that can subscribe can also delete because nobody re-checks the action.

## 2. The Concept

WebSockets are not HTTP requests after the upgrade, and they have no built-in authentication:

- **WSS only** — `ws://` exposes messages to eavesdropping and modification.
- **Origin allowlist** — browsers include `Origin` on the handshake and malicious JavaScript cannot override it. Compare exactly; a substring check accepts lookalike hosts. This stops Cross-Site WebSocket Hijacking (CSWSH).
- **Tokens** — for browser clients, prefer a token in the first message over WSS; a token in a URL lands in access logs. Until it validates, accept only the auth message.
- **Message-level authorization** — the connection being authenticated does not make every action on it lawful. Check each action against the identity's permissions.
- **Limits** — bound frame size (64 KB is a common starting point), message rate, stream length and connection count. Long-lived connections outlive sessions, so close them on logout and revalidate periodically.
- **Logging** — HTTP access logs only capture the upgrade. Log auth failures and validation failures without logging tokens or full message bodies.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureWebsocket.ts`](../examples/vulnerable/src/insecureWebsocket.ts) accepts `ws://`, ignores `Origin`, allows a token in the URL, authorises `delete` for any reader and has no frame limit.

## 4. Secure Solution

[`examples/secure/src/websocketSafety.ts`](../examples/secure/src/websocketSafety.ts):

- `allowUpgrade` requires `wss`, an exact trusted origin, no token in the URL and a valid session.
- `authorizeMessage` checks `reader` for subscribe and `admin` for delete.
- `withinPayloadLimit` caps frames; `shouldCloseOnLogout` models closing connections when a session ends.

## 5. Verification

[`examples/secure/tests/websocketSafety.test.ts`](../examples/secure/tests/websocketSafety.test.ts) covers each upgrade signal, per-action authorization, frame size and logout. The vulnerable tests show every bypass succeeding.

**Key takeaways:** WSS, exact origin allowlist, no tokens in URLs, authorize each message, bound frames and close connections on logout. Stage 19 covers long-lived connections across services.

Diagram: [07 — WebSockets](../diagrams/07-websocket.md). Sources: [OWASP WebSocket Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html), [CWE-1385](https://cwe.mitre.org/data/definitions/1385.html).
