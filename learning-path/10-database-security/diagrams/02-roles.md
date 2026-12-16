# What the account can do

Covers `roles.ts`.

```mermaid
flowchart LR
    Service[Service] --> Account[Its own database role]
    Account --> Grants[Direct and inherited grants]
    Grants --> Check{Least privilege for this job?}
    Check -->|no| Refuse[Never grant]
    Check -->|yes| Connect[Only from allowed hosts]
```

Read it as: one shared superuser account collapses every boundary. The app must not own its tables — owners bypass RLS.
