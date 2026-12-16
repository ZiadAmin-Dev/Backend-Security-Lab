# Channel and method

Covers `grpcSafety.ts`.

```mermaid
flowchart LR
    Call[gRPC call] --> Tls[TLS and metadata]
    Tls --> Method{Known method and role?}
    Method -->|no| Deny[UNAUTHENTICATED or PERMISSION_DENIED]
    Method -->|yes| Limits[Message size and stream bounds]
    Limits --> Reflect[Reflection off in production]
```

Read it as: TLS protects the bytes but is not a permission check. Credentials live in metadata; reflection advertises the surface.
