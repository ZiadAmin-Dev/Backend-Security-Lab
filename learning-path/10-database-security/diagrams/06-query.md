# Bounds on work

Covers `queryAbuse.ts`.

```mermaid
flowchart LR
    Query[Request] --> Limit[LIMIT capped server-side]
    Limit --> Timeout[Statement timeout]
    Timeout --> Pool[Pool capacity reserved]
    Pool --> Tx[Short transaction, known isolation]
    Tx --> Migration[Reviewed migration]
```

Read it as: the database will do whatever the query asks. Every ceiling is a decision you must make.
