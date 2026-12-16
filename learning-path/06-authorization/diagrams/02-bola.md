# Scoped object lookup

Covers `ownership.ts`.

```mermaid
flowchart LR
    Id[Caller supplies order id] --> Scope[Filter by tenant + owner]
    Scope --> Hit{Match?}
    Hit -->|yes| View[Return projected fields only]
    Hit -->|no| Null[Return null: same as not found]
```

Read it as: the ownership rule runs while selecting the record. There is no point at which an unauthorised object is available to the handler, and missing and forbidden are indistinguishable from outside.
