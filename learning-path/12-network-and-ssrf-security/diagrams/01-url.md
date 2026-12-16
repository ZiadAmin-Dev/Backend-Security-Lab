# The URL boundary

Covers `urlBoundary.ts`.

```mermaid
flowchart LR
    Raw[Caller URL] --> Ambiguity{Ambiguous shape?}
    Ambiguity -->|yes| Refuse[400]
    Ambiguity -->|no| Parse[Parse with one parser]
    Parse --> Scheme{Scheme and port allowed?}
    Scheme -->|no| Refuse
    Scheme -->|yes| Parts[Keep host, scheme, port]
    Parts --> Build[Rebuild request with fixed path]
```

Read it as: the caller supplies a claim, and the server rebuilds the request from validated parts.
