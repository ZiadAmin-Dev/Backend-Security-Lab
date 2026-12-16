# Refresh rotation and reuse

Covers `refresh.ts`.

```mermaid
flowchart LR
    Issue[Issue refresh in family] --> Use[Use token]
    Use --> Rotate[Mark used, issue new token]
    Use --> Replay{Same token again?}
    Replay -->|yes| Alarm[Revoke whole family]
    Replay -->|no| Rotate
```

One family per login. A reused token is treated as theft because we cannot tell a retry from an attacker, so the safe failure is to revoke everything.
