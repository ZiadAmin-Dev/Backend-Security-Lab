# Cookie boundaries

Covers `cookies.ts`.

```mermaid
flowchart LR
    Server[Set-Cookie] --> Attributes[Secure, HttpOnly, SameSite, Path]
    Attributes --> Browser[Browser stores cookie]
    Browser --> Request[Sent only on matching requests]
    Attributes --> Prefix[__Host- or __Secure- rules]
```

The attributes decide *who can read* and *when it is sent*. They do not authorize anything — that remains server-side. `SameSite=None` requires `Secure`, and `__Host-` forbids `Domain`.
