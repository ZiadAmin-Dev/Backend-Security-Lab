# Stage 05 diagram index

One diagram for sessions, cookies, JWT, OAuth, OIDC and API keys would be a wall of boxes. Following [ADR-0009](../../../docs/design-decisions/ADR-0009-split-large-diagrams.md), each flow has its own small diagram.

```mermaid
flowchart LR
    A[Session state] --> B[Signed tokens]
    B --> C[Delegated flows]
    C --> D[Service credentials]
```

How to read: this only shows the shape. Open the focused diagram you need.

| Diagram | Question it answers | Module |
|---|---|---|
| [01 — Sessions](01-sessions.md) | How does a session id stay safe? | `sessions.ts` |
| [02 — Cookies](02-cookies.md) | Who can read a cookie and when is it sent? | `cookies.ts` |
| [03 — JWT](03-jwt.md) | What makes a signed token trustworthy? | `jwt.ts` |
| [04 — Refresh](04-refresh.md) | How do we detect a stolen refresh token? | `refresh.ts` |
| [05 — OAuth](05-oauth.md) | How does authorization code with PKCE work? | `oauth.ts` |
| [06 — OIDC](06-oidc.md) | How is an ID token different from an access token? | `oidc.ts` |
| [07 — API keys](07-api-keys.md) | How do service credentials stay usable but limited? | `apiKeys.ts` |
