# Signed token checks

Covers `jwt.ts`.

```mermaid
flowchart LR
    Token[JWT] --> Header[Read protected header]
    Header --> Alg{Algorithm allowed?}
    Alg -->|no| Reject
    Alg -->|yes| Kid[Look up key by kid]
    Kid --> Verify[Verify signature, iss, aud, exp, nbf]
    Verify --> Type{Expected token type?}
    Type -->|no| Reject
    Type -->|yes| Accept
```

The header selects a key; it never decides what is acceptable. Rotation adds a new `kid` while old keys stay in the ring until their tokens expire.
