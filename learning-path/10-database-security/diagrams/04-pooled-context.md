# One connection, two requests

Covers `tenantContext.ts`.

```mermaid
flowchart LR
    Borrow[Borrow connection] --> Set[SET LOCAL tenant]
    Set --> Work[Read rows]
    Work --> Release[Release: clear tenant]
    Release --> Borrow2[Next borrower]
    Borrow2 --> None[No stale context]
```

Read it as: session state belongs to the physical connection. Forgetting the reset leaks the previous request's tenant.
