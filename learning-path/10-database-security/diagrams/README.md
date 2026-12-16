# Stage 10 diagram index

One diagram for nine data-security topics would be a wall of boxes. Following [ADR-0009](../../../docs/design-decisions/ADR-0009-split-large-diagrams.md), each question gets its own small diagram.

```mermaid
flowchart LR
    A[Data] --> B[Access and policies]
    B --> C[Session and query limits]
    C --> D[Copies and boundaries]
```

How to read: this only shows the shape. Open the focused diagram you need. No real PostgreSQL server runs in this stage.

| Diagram | Question it answers | Module |
|---|---|---|
| [01 — Classification](01-classification.md) | Which fields leave the service? | `classification.ts` |
| [02 — Roles](02-roles.md) | What can this database account do? | `roles.ts` |
| [03 — RLS](03-rls.md) | Who bypasses the row policy? | `rls.ts` |
| [04 — Pooled context](04-pooled-context.md) | Which tenant does this connection remember? | `tenantContext.ts` |
| [05 — Definer](05-definer.md) | Whose privileges run this function? | `definer.ts` |
| [06 — Query abuse](06-query.md) | What bounds the work? | `queryAbuse.ts` |
| [07 — Encryption](07-encryption.md) | Hash, encrypt, or leave plain? | `encryption.ts` |
| [08 — Lifecycle](08-lifecycle.md) | Where else does the data live? | `dataLifecycle.ts` |
| [09 — Boundaries](09-boundaries.md) | Which service, region and tenant? | `boundaries.ts` |
