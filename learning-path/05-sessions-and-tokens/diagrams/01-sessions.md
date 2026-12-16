# Session lifecycle

Covers `sessions.ts`.

```mermaid
flowchart LR
    Pre[Pre-login id] --> Rotate[rotateOnLogin issues fresh id]
    Rotate --> Active[Active session]
    Active --> Idle{Idle or absolute limit?}
    Idle -->|yes| Dead[Reject and tombstone]
    Active --> Logout[logout revokes]
    Logout --> Dead
```

Read it as: the id the browser had before login is never trusted afterwards. Idle and absolute clocks are separate, and logout leaves a tombstone so a replayed id looks unknown.
