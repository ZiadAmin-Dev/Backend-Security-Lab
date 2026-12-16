# Security events and suspicious logins

Covers `monitoring.ts`. Stage 16 expands this into full logging and incident response.

```mermaid
flowchart LR
    Event[login failure, success, MFA failure, logout] --> Record[Event: type, email, time, correlation id]
    Record --> Count[Count failures in window]
    Count --> Signal{Suspicious?}
    Signal -->|yes| Alert[Investigate or raise the bar]
```

How to read it:

- The event shape has no password, token, or code field. Secrets must never enter the audit trail.
- "Suspicious" is a signal, not a verdict. It must not silently become a permanent lockout.
