# Stage 12 diagram index

One diagram for nine outbound-security topics would be a wall of boxes. Following [ADR-0009](../../../docs/design-decisions/ADR-0009-split-large-diagrams.md), each question gets its own small diagram.

```mermaid
flowchart LR
    A[Untrusted destination] --> B[Parse and classify]
    B --> C[Pin and bound]
    C --> D[Connect or refuse]
```

How to read: this only shows the shape. No real socket, DNS lookup, proxy or provider is contacted anywhere in this stage. Open the focused diagram you need.

| Diagram | Question it answers | Module |
|---|---|---|
| [01 — URL boundary](01-url.md) | What is the actual destination? | `urlBoundary.ts` |
| [02 — Address policy](02-address.md) | Which address will the socket use? | `addressPolicy.ts` |
| [03 — Redirects](03-redirects.md) | What happens on the next hop? | `redirects.ts` |
| [04 — Egress policy](04-egress.md) | Where may this service connect at all? | `egressPolicy.ts` |
| [05 — Request budget](05-budget.md) | What does one request cost? | `requestBudget.ts` |
| [06 — Webhooks](06-webhooks.md) | Is this delivery genuine and new? | `webhookReceiver.ts` |
| [07 — Host header](07-host.md) | Which host did the caller ask for? | `hostHeader.ts` |
| [08 — Framing](08-framing.md) | Where does one request end? | `framing.ts` |
| [09 — Remote fetching](09-remote-fetch.md) | Which URLs inside content may be fetched? | `remoteFetch.ts` |
