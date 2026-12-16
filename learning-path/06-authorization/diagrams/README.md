# Stage 06 diagram index

One diagram for eight authorization topics would be a wall of boxes. Following [ADR-0009](../../../docs/design-decisions/ADR-0009-split-large-diagrams.md), each topic has its own small diagram.

```mermaid
flowchart LR
    A[Models] --> B[Object and function checks]
    B --> C[Tenant and field boundaries]
    C --> D[Freshness and delegation]
```

How to read: this only shows the shape. Open the focused diagram you need.

| Diagram | Question it answers | Module |
|---|---|---|
| [01 — Models](01-models.md) | Where does each model keep the decision? | `models.ts` |
| [02 — BOLA](02-bola.md) | How does a scoped lookup stop an id change? | `ownership.ts` |
| [03 — BFLA and BOPLA](03-bfla-bopla.md) | Which check blocks a privileged function, and which blocks a privileged field? | `functionAuthz.ts`, `fieldAuthz.ts` |
| [04 — Tenant isolation](04-tenant.md) | How does tenant context reach queries, caches and jobs? | `tenant.ts` |
| [05 — Enforcement points](05-enforcement.md) | Which component decides, and which one stops the request? | `enforcement.ts` |
| [06 — Freshness and races](06-freshness.md) | How do epochs and re-checks keep a decision true? | `freshness.ts` |
| [07 — Delegation](07-delegation.md) | Why must a service check its caller as well as itself? | `delegation.ts` |
