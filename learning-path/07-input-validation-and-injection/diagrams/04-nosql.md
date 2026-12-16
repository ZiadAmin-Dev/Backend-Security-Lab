# A filter built, not spread

Covers `nosqlQuery.ts`.

```mermaid
flowchart LR
    Body[Request body] --> Ops{Operator or dotted key?}
    Ops -->|yes| Stop[Refuse whole filter]
    Ops -->|no| Fields{Field on allowlist?}
    Fields -->|no| Stop
    Fields -->|yes| Build[Fresh object from strings]
```

Read it as: no caller object becomes a query object. The filter is assembled field by field, so there is no `$ne` to reinterpret.
