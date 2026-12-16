# Request framing

Covers `framing.ts`.

```mermaid
flowchart LR
    Headers[Request headers] --> Both{Content-Length and Transfer-Encoding?}
    Both -->|yes| Reject[400 and close]
    Both -->|no| Ambiguous{Duplicate, obfuscated or folded?}
    Ambiguous -->|yes| Reject
    Ambiguous -->|no| Frame[One clear framing rule]
    Frame --> Drain[Read or discard the whole body]
```

Read it as: leftover bytes on a reused connection become a request nobody validated.
