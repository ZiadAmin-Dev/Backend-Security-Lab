# Rate and cost limits

Covers `rateLimits.ts`.

```mermaid
flowchart LR
    Client[Client identity] --> Bucket[Own token bucket]
    Clock[Elapsed time] --> Refill[Add tokens]
    Refill --> Bucket
    Work[Operation cost] --> Check{Enough tokens and budget?}
    Bucket --> Check
    Check -->|no| Stop[429 with Retry-After]
    Check -->|yes| Upstream[Paid upstream call]
```

Read it as: a global counter starves everyone, and counting requests misses expensive work. Charge for what you actually do.
