# Request budget

Covers `requestBudget.ts`.

```mermaid
flowchart LR
    Request[Outbound request] --> Limits{Time, bytes, redirects within budget?}
    Limits -->|no| Stop[408, 413 or 400]
    Limits -->|yes| Stream[Read chunks up to cap]
    Stream --> Failure{Transient and idempotent?}
    Failure -->|no| Done[Return or fail once]
    Failure -->|yes| Backoff[Capped delay with jitter]
    Backoff --> Retry[Retry within attempt budget]
```

Read it as: a cheap caller request must not buy unlimited server work.
