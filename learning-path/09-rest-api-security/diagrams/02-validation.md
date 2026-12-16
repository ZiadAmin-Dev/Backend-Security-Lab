# Validation and responses

Covers `validation.ts`.

```mermaid
flowchart LR
    Request[Request] --> Method{Method allowed?}
    Method -->|no| Stop405[405]
    Method -->|yes| Type{Content type and size?}
    Type -->|wrong| Stop415[415 or 413]
    Type -->|ok| Body{Strict fields?}
    Body -->|no| Stop400[400]
    Body -->|yes| Handler[Handler]
    Handler --> Project[Project response fields]
```

Read it as: each rejected claim has its own status. Responses are projections too, so a new stored field cannot leak automatically.
