# A genuine, fresh delivery

Covers `webhooks.ts`.

```mermaid
flowchart LR
    Post[POST delivery] --> Sig{Valid HMAC on raw body?}
    Sig -->|no| Stop[401]
    Sig -->|yes| Fresh{Timestamp within tolerance?}
    Fresh -->|no| Stop
    Fresh -->|yes| Seen{Event id already processed?}
    Seen -->|yes| Ack[200, no side effect]
    Seen -->|no| Process[Process and record id]
```

Read it as: a captured delivery has a valid signature. Freshness and the event-id record are what stop replay.
