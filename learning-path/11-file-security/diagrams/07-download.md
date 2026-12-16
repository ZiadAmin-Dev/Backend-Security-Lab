# Every fetch is access control

Covers `downloadAuth.ts`.

```mermaid
flowchart LR
    Id[Download id] --> Opaque{Guessable?}
    Opaque -->|yes| Deny[404]
    Opaque -->|no| Tenant{Same tenant?}
    Tenant -->|no| Deny
    Tenant -->|yes| Owner{Owner or admin?}
    Owner -->|no| Deny
    Owner -->|yes| Serve[Attachment with safe headers]
```

Read it as: forbidden and missing look identical. A presigned URL is a short-lived exception, not a permanent link.
