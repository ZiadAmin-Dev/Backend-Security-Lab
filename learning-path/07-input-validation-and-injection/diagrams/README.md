# Stage 07 diagram index

One diagram for eight injection topics would be a wall of boxes. Following [ADR-0009](../../../docs/design-decisions/ADR-0009-split-large-diagrams.md), each hop has its own small diagram.

```mermaid
flowchart LR
    A[Boundary] --> B[Query and process]
    B --> C[Output contexts]
    C --> D[Logs]
```

How to read: this only shows the shape. Open the focused diagram you need.

| Diagram | Question it answers | Module |
|---|---|---|
| [01 — Input handling](01-input.md) | Where do validation, normalization and size limits belong? | `inputHandling.ts` |
| [02 — Schemas](02-schemas.md) | How does a strict schema produce a trusted value? | `schemas.ts` |
| [03 — SQL](03-sql.md) | What goes in the SQL text and what goes in values? | `sqlQuery.ts` |
| [04 — NoSQL](04-nosql.md) | How does a filter stay data instead of becoming operators? | `nosqlQuery.ts` |
| [05 — Commands](05-command.md) | Why is an argument object safer than a command string? | `safeProcess.ts` |
| [06 — Templates](06-templates.md) | Where does output encoding happen? | `templates.ts` |
| [07 — Other interpreters](07-structured.md) | What does each interpreter need to stay fixed? | `structured.ts` |
| [08 — Logging](08-logging.md) | How does one input event stay one log event? | `safeLogging.ts` |
