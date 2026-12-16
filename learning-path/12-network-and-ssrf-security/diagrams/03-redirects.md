# Redirect validation

Covers `redirects.ts`.

```mermaid
flowchart LR
    Response[3xx with Location] --> Budget{Hops left?}
    Budget -->|no| Refuse[Stop]
    Budget -->|yes| Validate[Validate new scheme, host, address]
    Validate -->|fail| Refuse
    Validate -->|pass| Downgrade{https to http?}
    Downgrade -->|yes| Refuse
    Downgrade -->|no| Hop[Resolve and pin again]
```

Read it as: each hop is a fresh destination, not the original request with a new address.
