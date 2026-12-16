# Two separate decisions

Covers `cors.ts`.

```mermaid
flowchart LR
    Request[Cross-origin request] --> Server[Server authorizes action]
    Server --> Response[Response with CORS headers]
    Response --> Browser{Browser read policy}
    Browser -->|allowed| Script[JavaScript reads it]
    Browser -->|denied| Hidden[Script sees an error]
    Other[curl or bot] --> Server
```

Read it as: CORS only affects the top-right branch. It never changes what the server did, and non-browser clients ignore it entirely.
