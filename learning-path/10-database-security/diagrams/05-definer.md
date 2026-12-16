# Whose privileges run

Covers `definer.ts`.

```mermaid
flowchart LR
    Caller[Caller] --> Func[SECURITY DEFINER function]
    Func --> Owner[Runs as owner]
    Func --> Path[search_path: trusted schemas first, pg_temp last]
    Path --> Revoke[PUBLIC execute revoked in creating transaction]
    Revoke --> Safe[Narrow, reviewed operation]
```

Read it as: an untrusted caller who can create a temp table can shadow an unqualified name. Pin the path.
