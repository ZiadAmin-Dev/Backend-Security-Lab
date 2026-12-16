# Copies of the data

Covers `dataLifecycle.ts`.

```mermaid
flowchart LR
    Primary[Primary data] --> Backup[Encrypted, restricted, restore-tested]
    Primary --> Replica[Read-only, TLS, own credential]
    Primary --> Export[Approved and logged]
    Primary --> Logs[Redacted parameters]
    Backup --> Retention[Retention and deletion]
```

Read it as: a copy is the data with its own controls. An untested backup is not a backup.
