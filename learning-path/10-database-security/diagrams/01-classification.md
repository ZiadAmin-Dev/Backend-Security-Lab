# Fields that leave

Covers `classification.ts`.

```mermaid
flowchart LR
    Row[Stored row] --> Rules[Classification rules]
    Rules --> Viewer{Viewer rank}
    Viewer -->|allowed| Project[Selected fields]
    Viewer -->|too sensitive| Omit[Field stays in the database]
    Project --> Mask[Mask test data]
    Omit --> Retain[Retention clock still applies]
```

Read it as: a new secret column is invisible until someone deliberately adds a rule. Minimization comes before protection.
