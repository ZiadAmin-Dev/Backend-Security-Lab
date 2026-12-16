# Who sees the row

Covers `rls.ts`.

```mermaid
flowchart LR
    Query[Row access] --> Rls{RLS enabled?}
    Rls -->|no| All[SQL privileges decide]
    Rls -->|yes| Bypass{Superuser, BYPASSRLS or owner without FORCE?}
    Bypass -->|yes| All
    Bypass -->|no| Policies[Permissive OR, restrictive AND]
    Policies --> Visible[Matching rows only]
```

Read it as: `FORCE ROW LEVEL SECURITY` closes the owner gap. `row_security = off` errors instead of silently omitting rows.
