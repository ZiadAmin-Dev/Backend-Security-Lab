# Header hints

Covers `securityHeaders.ts`.

```mermaid
flowchart LR
    Type[Correct Content-Type] --> Sniff[nosniff backs it up]
    Frame[X-Frame-Options DENY] --> Embedding[Browser refuses framing]
    HSTS[Strict-Transport-Security] --> Upgrade[Browser uses HTTPS first]
    Ref[Referrer-Policy] --> Leak[Less URL data leaves]
```

Read it as: each header changes one browser behaviour. None of them authorizes a request — that stays on the server.
