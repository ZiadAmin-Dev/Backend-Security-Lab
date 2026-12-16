# Where files live

Covers `storage.ts`.

```mermaid
flowchart LR
    Id[Opaque storage id] --> Key[Server-owned path or object key]
    Key --> Place[Outside webroot, private, non-executable]
    Place --> Cleanup[Temp files removed on every path]
```

Read it as: client names never become paths, and a leftover temp file is still your data.
