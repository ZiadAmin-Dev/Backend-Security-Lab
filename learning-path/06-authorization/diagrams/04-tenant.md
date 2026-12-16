# Tenant context across hops

Covers `tenant.ts`.

```mermaid
flowchart LR
    Req[Request with tenant T] --> Q[Query: tenant = T]
    Req --> K[Cache key includes T]
    Req --> J[Job carries T]
    Q --> Data[Only T rows]
    K --> Hit[Only T entries]
    J --> Fail{ T present and owner? }
    Fail -->|no| Stop[Fail closed]
```

Read it as: the boundary must survive three different mechanisms. A job with no tenant never reaches the data at all.
