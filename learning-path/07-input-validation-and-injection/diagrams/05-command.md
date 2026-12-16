# A process plan, not a command string

Covers `safeProcess.ts`.

```mermaid
flowchart LR
    Choice[Internal command choice] --> File[Fixed executable]
    Value[Filename] --> Check{Strict character set?}
    Check -->|no| Stop[Refuse]
    Check -->|yes| Args[Own argument slot]
    File --> Plan[Plan object]
    Args --> Plan
    Plan --> Runner[Fake runner records it]
```

Read it as: with no command string, a semicolon has nothing to attach to. The lab runner records the plan instead of starting a process.
