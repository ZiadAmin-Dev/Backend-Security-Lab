# Service, region, tenant

Covers `boundaries.ts`.

```mermaid
flowchart LR
    Service[Service identity] --> Grant[Narrow schema and object grants]
    Region[Region] --> Check{Same region?}
    Grant --> Check
    Tenant[Tenant in event envelope] --> Worker[Worker enforces same boundary]
    Check --> Worker
    Worker --> Rotate[Rehearsed credential rotation]
```

Read it as: a shared credential cannot express a boundary. Every hop carries service, region and tenant.
