# Entry by entry

Covers `archives.ts`.

```mermaid
flowchart LR
    Archive[Uploaded archive] --> Names{Every entry name contained?}
    Names -->|no| Refuse[Reject whole archive]
    Names -->|yes| Links{Any link entry?}
    Links -->|yes| Refuse
    Links -->|no| Budget{Count, size and ratio ok?}
    Budget -->|no| Refuse
    Budget -->|yes| Extract[Extract bounded contents]
```

Read it as: one hostile entry rejects the archive. A tiny compressed file can expand into gigabytes.
