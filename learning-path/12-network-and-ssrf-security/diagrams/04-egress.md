# Egress policy

Covers `egressPolicy.ts`.

```mermaid
flowchart LR
    Hop[Validated hop] --> Public{Public address?}
    Public -->|no| Deny[403]
    Public -->|yes| Mode{Allowlist or blocklist?}
    Mode -->|allowlisted| Allow[Connect to pinned IP]
    Mode -->|not allowed| Deny
    Allow --> Egress[Network egress filter: second layer]
```

Read it as: the network layer limits the blast radius, but the application still decides first.
