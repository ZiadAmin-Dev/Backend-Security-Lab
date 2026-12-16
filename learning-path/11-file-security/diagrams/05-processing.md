# The process boundary

Covers `processing.ts`.

```mermaid
flowchart LR
    File[Untrusted file] --> Sandbox[Fresh sandbox, non-root]
    Sandbox --> Net[No network, no file scheme]
    Net --> Format[Explicit expected format]
    Format --> Limits[Timeout and resource caps]
    Limits --> Result[Output, then destroy sandbox]
```

Read it as: engine flags help but the reliable boundary is the process around it.
