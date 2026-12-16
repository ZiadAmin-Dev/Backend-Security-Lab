# Connection and messages

Covers `websocketSafety.ts`.

```mermaid
flowchart LR
    Upgrade[Handshake] --> Wss[WSS only]
    Wss --> Origin[Exact origin allowlist]
    Origin --> Session[Valid session, no token in URL]
    Session --> Open[Connection open]
    Open --> Each{Each message authorized?}
    Each -->|no| Deny[Refuse action]
    Each -->|yes| Act[Act]
```

Read it as: passing the handshake permits the connection, not every action on it. Logout must close it.
