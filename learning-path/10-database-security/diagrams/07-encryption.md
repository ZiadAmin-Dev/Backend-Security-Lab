# Protect the right way

Covers `encryption.ts`.

```mermaid
flowchart LR
    Field[Field purpose] --> Kind{Verify or read back?}
    Kind -->|verify| Hash[Slow password hash]
    Kind -->|read back| Encrypt[AES-GCM with fresh nonce]
    Kind -->|not sensitive| Plain[Plain]
    Encrypt --> Keys[Keys separate and rotated]
```

Read it as: encryption is reversible and hashing is not. Authenticated modes and unique nonces are not optional.
