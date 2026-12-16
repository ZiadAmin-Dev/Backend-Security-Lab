# The arrival boundary

Covers `uploadBoundary.ts`.

```mermaid
flowchart LR
    Client[Name, declared type, bytes] --> Name{Filename safe?}
    Name -->|no| Refuse[400]
    Name -->|yes| Size{Within size cap?}
    Size -->|no| Refuse
    Size -->|yes| Ext{Extension allowlisted?}
    Ext -->|no| Refuse
    Ext -->|yes| Name2[Server generates storage name]
```

Read it as: the client supplies claims, not facts. The server owns the stored name.
