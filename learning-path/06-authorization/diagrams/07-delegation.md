# Two authorities, one export

Covers `delegation.ts`.

```mermaid
flowchart LR
    Caller[Caller identity from verified context] --> Service[Reporting service]
    Service --> Own{Service grant?}
    Own -->|no| Deny[Forbidden]
    Own -->|yes| Check[Caller may read each object?]
    Check -->|no| Deny
    Check -->|yes| Export[Export and audit]
```

Read it as: the service's power is a condition, never a substitute. An `X-User-Id` header is not an input to this diagram.
