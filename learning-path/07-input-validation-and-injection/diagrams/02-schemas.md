# Strict schema boundary

Covers `schemas.ts`.

```mermaid
flowchart LR
    Body[Unknown body] --> Schema{Strict schema}
    Schema -->|missing or malformed| Fail[One generic error]
    Schema -->|invented field| Fail
    Schema -->|valid| Value[Typed value, parsed once]
    Value --> Next[Every downstream consumer]
```

Read it as: the raw body stops at the schema. Downstream code never sees the unparsed object, so one forgotten check cannot reopen the hole.
