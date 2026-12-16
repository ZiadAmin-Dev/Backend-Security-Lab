# The route really deployed

Covers `inventory.ts`.

```mermaid
flowchart LR
    Request[Method and path] --> Inventory{In the inventory?}
    Inventory -->|no or retired| Stop[404]
    Inventory -->|yes| Check[Version, environment, exposure, auth]
    Check --> Audit[Find undocumented and weak hosts]
```

Read it as: the router knows what actually runs. Undocumented and deprecated endpoints are reported, not silently trusted.
