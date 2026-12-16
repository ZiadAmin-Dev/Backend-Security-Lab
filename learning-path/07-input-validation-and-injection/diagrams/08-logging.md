# One input event, one log event

Covers `safeLogging.ts`.

```mermaid
flowchart LR
    Fields[Untrusted fields] --> Secret{Secret by name?}
    Secret -->|yes| Redact[REDACTED]
    Secret -->|no| Escape[Escape CRLF, bound length]
    Redact --> Json[Structured JSON event]
    Escape --> Json
```

Read it as: the attacker cannot start a new line, cannot put a token in the file, and cannot flood the log with one giant field.
