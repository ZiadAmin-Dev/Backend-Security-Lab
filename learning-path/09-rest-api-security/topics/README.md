# Stage 09 topic notes

The stage README gives the map and shared theory. These notes give the depth for each insecure/secure pair. Open one when you want the API-specific reason a control belongs where it does.

| Note | Question it answers |
|---|---|
| [01 — Inventory](01-inventory.md) | Why is a documented API not an inventory? |
| [02 — Validation](02-validation.md) | Why do status codes and response fields matter as much as input checks? |
| [03 — Authorization and errors](03-authorization-and-errors.md) | Why is the gateway not enough, and how should denials look? |
| [04 — Pagination and sorting](04-pagination-and-sorting.md) | How does one request become a thousand? |
| [05 — Rate and cost limits](05-rate-and-cost.md) | Why does a global counter fail, and what does cost have to do with it? |
| [06 — GraphQL](06-graphql.md) | Why does a single request need depth, amount and batch limits? |
| [07 — WebSockets](07-websockets.md) | Why is a connection not the same as permission for every message? |
| [08 — gRPC](08-grpc.md) | What does TLS not do, and what lives in metadata? |
| [09 — Webhooks](09-webhooks.md) | Why does a valid signature still allow replay? |

Each note follows the five-part Topic Explanation Guidelines in `AGENTS.md`: **The Problem**, **The Concept**, **Vulnerable Code**, **Secure Solution**, and **Verification**. A beginner should finish a note understanding the problem, the concept, the vulnerability and why the fix works. Every note links the code, its focused diagram and its tests.
