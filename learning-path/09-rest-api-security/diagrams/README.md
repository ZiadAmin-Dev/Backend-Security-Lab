# Stage 09 diagram index

One diagram for nine API topics would be a wall of boxes. Following [ADR-0009](../../../docs/design-decisions/ADR-0009-split-large-diagrams.md), each question gets its own small diagram.

```mermaid
flowchart LR
    A[Surface] --> B[Boundaries and checks]
    B --> C[Limits]
    C --> D[Alternative protocols]
```

How to read: this only shows the shape. Open the focused diagram you need. No real server or browser runs in this stage.

| Diagram | Question it answers | Module |
|---|---|---|
| [01 — Inventory](01-inventory.md) | Which routes actually exist? | `inventory.ts` |
| [02 — Validation](02-validation.md) | Which checks produce which status codes? | `validation.ts` |
| [03 — Authorization](03-authorization.md) | What does the gateway know that the service does not? | `apiAuthz.ts` |
| [04 — Query safety](04-query.md) | What is a value and what is structure? | `querySafety.ts` |
| [05 — Rate limits](05-rate.md) | Who is limited and what is the work worth? | `rateLimits.ts` |
| [06 — GraphQL](06-graphql.md) | How can one request do a thousand operations? | `graphqlSafety.ts` |
| [07 — WebSockets](07-websocket.md) | Is a connection a permission? | `websocketSafety.ts` |
| [08 — gRPC](08-grpc.md) | What does the channel protect, and what does it not? | `grpcSafety.ts` |
| [09 — Webhooks](09-webhook.md) | What makes a delivery genuine and fresh? | `webhooks.ts` |
