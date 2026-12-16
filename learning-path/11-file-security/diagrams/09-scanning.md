# One signal, not a verdict

Covers `scanning.ts`.

```mermaid
flowchart LR
    Scan[Scan result] --> Engine{Named engine?}
    Engine -->|no| Quarantine[Hold]
    Engine -->|yes| Status{Clean?}
    Status -->|no| Quarantine
    Status -->|yes| Fresh{Signatures fresh?}
    Fresh -->|no| Quarantine
    Fresh -->|yes| Pass[Still keep all other controls]
```

Read it as: clean means "no known signature right now", not "safe for your parser" and not "no active content".
