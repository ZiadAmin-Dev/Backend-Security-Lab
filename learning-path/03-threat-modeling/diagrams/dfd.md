# Data-flow diagram with trust boundaries

This small DFD shows the SaaS scenario used in the lesson. Dashed lines mark trust boundaries where security decisions must be explicit.

```mermaid
flowchart LR
    Customer -->|login and order requests| API
    Admin -->|privileged requests| API
    API -->|parameterized queries| DB[(Orders and accounts)]
    API -->|audit events| Log[Audit log]
    API -.->|browser boundary| Customer
    API -.->|admin boundary| Admin
    API -.->|data boundary| DB
```

How to read it:

- Assets are customer records, order records, administrative authority, and the audit trail.
- The browser boundary means client input and client identity claims are untrusted.
- The admin boundary means privileged functions need their own checks, even for a logged-in administrator.
- The data boundary means database access must be scoped, not assumed safe because it is "internal".

A threat model should name each boundary and ask what crosses it.
