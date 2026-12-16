# The first hop

Covers `inputHandling.ts`.

```mermaid
flowchart LR
    In[Raw input] --> Size{Within size cap?}
    Size -->|no| Stop[Refuse before parsing]
    Size -->|yes| Norm[Normalize to one form]
    Norm --> Check{Allowlist or fixed pattern?}
    Check -->|no| Stop
    Check -->|yes| Trusted[Trusted value for this boundary]
```

Read it as: validation produces a value the next layer can rely on. It does not make that value safe in SQL, HTML or a shell — those are later hops.
