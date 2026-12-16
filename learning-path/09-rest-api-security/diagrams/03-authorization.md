# Two layers of authorization

Covers `apiAuthz.ts`.

```mermaid
flowchart LR
    Request[Request] --> Gateway[Gateway: authenticated and known route]
    Gateway --> Service{Service: role, tenant, ownership}
    Service -->|no| Deny[401, 403 or 404]
    Service -->|yes| Fields[Field-level projection]
```

Read it as: the gateway cannot see the object. The service decides, and forbidden looks like not found so probing gains nothing.
