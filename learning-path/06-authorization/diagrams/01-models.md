# Where the decision lives

Covers `models.ts`.

```mermaid
flowchart LR
    P[Principal + action + object] --> R[RBAC: roles and inheritance]
    P --> A[ABAC: subject, object, environment attributes]
    P --> L[ReBAC: relationship to the object]
    P --> C[ACL: per-object grants]
    R --> D[Deny by default]
    A --> D
    L --> D
    C --> D
```

Read it as: four ways to store the answer, one rule at the end. If nothing matched, the answer is deny. Inheritance and relationships are convenient paths for access to grow, so they need the same default.
