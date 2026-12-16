# Webhook delivery

Covers `webhookReceiver.ts`.

```mermaid
flowchart LR
    Post[Inbound POST] --> Method{POST and small?}
    Method -->|no| Reject[405 or 413]
    Method -->|yes| Sig[HMAC over raw body]
    Sig -->|bad| Unauthorized[401]
    Sig -->|good| Fresh{Timestamp fresh?}
    Fresh -->|no| Bad[400]
    Fresh -->|yes| Seen{Event id already seen?}
    Seen -->|yes| Quiet[200, no effect]
    Seen -->|no| Process[200, process once]
```

Read it as: a valid signature is not a valid reason to process the same event twice.
