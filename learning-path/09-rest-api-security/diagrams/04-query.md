# Values versus structure

Covers `querySafety.ts`.

```mermaid
flowchart LR
    Params[Query parameters] --> Values[Page and page size: bounds]
    Params --> Structure[Sort and direction: fixed map]
    Values --> Cost[Price the work]
    Structure --> Cost
    Cost --> Ceiling{Within cost cap?}
    Ceiling -->|no| Refuse[400]
    Ceiling -->|yes| Run[Run bounded query]
```

Read it as: a sort column is not a value and cannot be parameterized. Map it from fixed choices instead.
