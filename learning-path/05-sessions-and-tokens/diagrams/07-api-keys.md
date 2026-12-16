# API key lifecycle

Covers `apiKeys.ts`.

```mermaid
flowchart LR
    Issue[Issue random key] --> Store[Store hash, scopes, limit]
    Store --> Use[Verify scope and usage]
    Use --> Rotate[Rotate: revoke old, issue new]
    Use --> Revoke[Revoke on leak]
```

Keys are passwords for programs. Keep them out of URLs and logs, give them narrow scopes, cap usage, and make rotation cheap enough to actually use.
