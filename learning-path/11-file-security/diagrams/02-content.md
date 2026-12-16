# Bytes over labels

Covers `contentInspection.ts`.

```mermaid
flowchart LR
    Bytes[Uploaded bytes] --> Magic{Magic bytes match?}
    Magic -->|no| Quarantine[Hold]
    Magic -->|yes| Declared{Declared type consistent?}
    Declared -->|no| Refuse[415]
    Declared -->|yes| Active{Active content?}
    Active -->|yes| Disarm[Strip or hold]
    Active -->|no| Reencode[Re-encode without metadata]
```

Read it as: a valid header proves the container, not the contents. PDFs can carry JavaScript actions.
