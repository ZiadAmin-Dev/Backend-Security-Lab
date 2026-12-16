# Host header and proxy trust

Covers `hostHeader.ts`.

```mermaid
flowchart LR
    Request[Incoming request] --> Host{Host allowlisted and origin-form?}
    Host -->|no| Refuse[400]
    Host -->|yes| Peer{Socket peer is trusted proxy?}
    Peer -->|no| UseRemote[Use socket address]
    Peer -->|yes| Chain[Walk XFF from the right]
    Chain --> Client[Rightmost non-proxy is the client]
```

Read it as: the leftmost forwarding value was chosen by the caller and cannot replace the one our proxy appended.
