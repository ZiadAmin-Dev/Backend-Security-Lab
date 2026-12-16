# Stage 11 diagram index

One diagram for nine file-security topics would be a wall of boxes. Following [ADR-0009](../../../docs/design-decisions/ADR-0009-split-large-diagrams.md), each question gets its own small diagram.

```mermaid
flowchart LR
    A[Arrival] --> B[Inspection and containment]
    B --> C[Storage and processing]
    C --> D[Authorized delivery]
```

How to read: this only shows the shape. Open the focused diagram you need. No real files or engines run in this stage.

| Diagram | Question it answers | Module |
|---|---|---|
| [01 — Upload boundary](01-upload.md) | Which claims does the caller control? | `uploadBoundary.ts` |
| [02 — Content](02-content.md) | What do the bytes actually say? | `contentInspection.ts` |
| [03 — Paths](03-paths.md) | Is the resolved path still inside the base? | `paths.ts` |
| [04 — Archives](04-archives.md) | What does an entry expand to? | `archives.ts` |
| [05 — Processing](05-processing.md) | What can the converter reach? | `processing.ts` |
| [06 — Storage](06-storage.md) | Where does the file live and who can read it? | `storage.ts` |
| [07 — Download](07-download.md) | Who may fetch this id? | `downloadAuth.ts` |
| [08 — Headers](08-headers.md) | Will the browser render or download it? | `headers.ts` |
| [09 — Scanning](09-scanning.md) | What does a clean result mean? | `scanning.ts` |
