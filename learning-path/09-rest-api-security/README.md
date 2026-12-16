# Stage 09 — REST API Security

**Status:** Published — tests run; learner completion not recorded.
**Goal:** Protect API endpoints, resources, operations and data exposed to clients or other services.
**Prerequisites:** [Stage 01](../01-web-and-network-foundations/README.md), [Stage 06](../06-authorization/README.md), [Stage 07](../07-input-validation-and-injection/README.md).
**Estimated time:** 180–210 minutes.

## Secure versus insecure — the core idea

We build **two versions of every important decision** in this stage. That is not because one file is "good" and the other "bad" — it is because a security theory only becomes real when you can point at the exact line that breaks it and the exact line that fixes it. The insecure file shows the root cause in isolation; the secure file shows the mitigation with its assumptions exposed.

The theory behind every pair is the same:

1. **Find the boundary.** A path, a method, a sort field, a batch, a handshake, a callback URL — each is a claim, not a fact.
2. **Name the root cause, not the symptom.** "The API was slow" is a symptom. "Page size came from the request without a ceiling" is the root cause.
3. **State attacker capability.** Reach a debug route, change a verb, ask for a million rows, batch 500 operations, forge a delivery, register an internal callback.
4. **Explain the mitigation mechanism.** Inventory, allowlists, projections, token buckets, cost ceilings, origin checks, signatures and idempotency — and *why* each breaks the attack.
5. **Admit the limits.** No real server, database, gateway or provider runs. A gateway rule is never the only control.
6. **Show the proof.** The test that fails on the insecure version and passes on the secure one.

| Topic | Insecure file | Secure file | Root cause in one line | Topic note |
|---|---|---|---|---|
| Inventory | `insecureInventory.ts` | `inventory.ts` | Undocumented and retired routes dispatch normally | [01 — Inventory](topics/01-inventory.md) |
| Validation | `insecureValidation.ts` | `validation.ts` | Any method, type or field; whole-object responses | [02 — Validation](topics/02-validation.md) |
| Authorization and errors | `insecureApiAuthz.ts` | `apiAuthz.ts` | Gateway check treated as object authorization | [03 — Authorization](topics/03-authorization-and-errors.md) |
| Pagination and sorting | `insecurePagination.ts` | `querySafety.ts` | Caller writes page size and SQL column | [04 — Pagination](topics/04-pagination-and-sorting.md) |
| Rate and cost limits | `insecureRateLimit.ts` | `rateLimits.ts` | One global counter, no refill or cost | [05 — Rate and cost](topics/05-rate-and-cost.md) |
| GraphQL | `insecureGraphql.ts` | `graphqlSafety.ts` | No depth, amount, cost or batch ceiling | [06 — GraphQL](topics/06-graphql.md) |
| WebSockets | `insecureWebsocket.ts` | `websocketSafety.ts` | Connection assumed to authorize every message | [07 — WebSockets](topics/07-websockets.md) |
| gRPC | `insecureGrpc.ts` | `grpcSafety.ts` | TLS treated as method authorization | [08 — gRPC](topics/08-grpc.md) |
| Webhooks | `insecureWebhook.ts` | `webhooks.ts` | No signature, freshness or deduplication | [09 — Webhooks](topics/09-webhooks.md) |

Read the stage README for the map and the shared theory; open a topic note when you want the full explanation of one pair. This two-layer shape is recorded in [ADR-0010](../../docs/design-decisions/ADR-0010-two-layer-stage-documentation.md).

## 1. Stage Overview

This stage teaches API-specific security: the attack surface is larger than a page, and callers are often automation. After it, the learner can inventory an API, enforce authentication and authorization on every route, validate requests and responses, bound resource use, and handle errors consistently across REST, GraphQL, WebSocket, gRPC and webhooks.

## 2. Prerequisites

Stage 01 for HTTP semantics; Stage 06 for object, function and property authorization; Stage 07 for validation boundaries and parameterization. Cookies and tokens come from Stages 04 and 05.

## 3. Learning Objectives

- Build an inventory of versions, environments, exposure and deprecated endpoints.
- Apply authentication and authorization at endpoint, object, property and function levels; explain gateway versus service responsibilities.
- Validate request bodies and content types; project response fields.
- Implement bounded pagination, fixed sort mappings, token-bucket rate limits and cost ceilings.
- Apply depth, amount and batch limits to GraphQL; origin and message checks to WebSockets; method checks to gRPC.
- Verify webhook signatures, freshness and idempotency; validate publisher callback URLs.

## 4. Topics and Subtopics

Nine topic notes carry the depth: [inventory](topics/01-inventory.md), [validation](topics/02-validation.md), [authorization](topics/03-authorization-and-errors.md), [pagination](topics/04-pagination-and-sorting.md), [rate and cost](topics/05-rate-and-cost.md), [GraphQL](topics/06-graphql.md), [WebSockets](topics/07-websockets.md), [gRPC](topics/08-grpc.md), [webhooks](topics/09-webhooks.md). Each explains the concept, why it matters, the failure mode, the mechanism, attacker impact, mitigation and limits.

## 5. Practical Backend Context

Nine focused secure modules and nine vulnerable modules, all in memory with fake hosts, identities and events. No real HTTP server, database, gateway, GraphQL engine or provider is contacted; time and identity are supplied by tests. No runtime dependency is added. Diagrams are split into an [index](diagrams/README.md) and nine focused flows.

## 6. Practical Labs and Implementation Plan

Labs 1–4 map to the stage README's plan: inventory and validation, authorization, resource abuse, and alternative API styles. The remaining modules cover GraphQL, WebSocket, gRPC and webhook specifics. Each has a vulnerable example, a secure implementation and negative tests. The design exercise asks the learner to decide which controls belong at the gateway and which must be enforced in the service. Do not build a real multi-service application here.

## 7. Testing and Verification

Run `npm install`, `npm test`, `npm run typecheck`. The 54 tests across 18 files prove unknown routes are refused, status codes are distinct and generic, sort structure is fixed, costs are capped, batches are counted, origins are checked and webhook replays are ignored. They explicitly do not prove a real gateway's configuration or a provider's exact signing format.

## 8. Common Mistakes and Misconceptions

Trusting a gateway for object-level authorization; returning whole database objects; letting clients choose sort fields; treating documentation as an inventory; accepting webhooks without signature verification; omitting GraphQL depth limits; assuming a WebSocket connection authorizes every action; putting credentials in URLs or method parameters.

## 9. References

[OWASP API Security Top 10:2023](https://owasp.org/API-Security/editions/2023/en/0x11-t10/), [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html), [GraphQL](https://cheatsheetseries.owasp.org/cheatsheets/GraphQL_Cheat_Sheet.html), [WebSocket](https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html), [gRPC](https://cheatsheetseries.owasp.org/cheatsheets/gRPC_Security_Cheat_Sheet.html), [Webhook](https://cheatsheetseries.owasp.org/cheatsheets/Webhook_Security_Cheat_Sheet.html), [OWASP ASVS 5.0.0](https://asvs.owasp.org/) and the [stage references](references.md).

## Lesson

### 1. Motivation and problem

A beta host bypassed a rate limit. A sort parameter rewrote SQL. One request asked for a million rows. A batch hid 500 operations behind one HTTP call. A forged webhook fulfilled an order. Each request was well formed and authenticated; the API-specific guards were missing.

### 2. Mental model

An API is a surface of routes, methods, fields and protocols. Every entry point needs identity, permission, validation and a resource budget. Browser controls from Stage 08 do not protect a script, and gateway rules cannot see objects. The service owns the decision.

### 3. Technical explanation

Inventory what runs and retire what does not. Validate method, type, size and fields; project responses; use precise generic status codes. Authorize at function, object and property levels in the service. Bind values and allowlist structure; price queries before running them. Use per-client token buckets and spending caps. GraphQL needs depth, amount and batch limits; WebSockets need origin checks and per-message authorization; gRPC needs TLS, metadata credentials and method roles; webhooks need raw-body signatures, freshness and idempotency.

### 4. Practical backend example

Secure modules: [inventory.ts](examples/secure/src/inventory.ts), [validation.ts](examples/secure/src/validation.ts), [apiAuthz.ts](examples/secure/src/apiAuthz.ts), [querySafety.ts](examples/secure/src/querySafety.ts), [rateLimits.ts](examples/secure/src/rateLimits.ts), [graphqlSafety.ts](examples/secure/src/graphqlSafety.ts), [websocketSafety.ts](examples/secure/src/websocketSafety.ts), [grpcSafety.ts](examples/secure/src/grpcSafety.ts), [webhooks.ts](examples/secure/src/webhooks.ts). Vulnerable comparisons are in `examples/vulnerable/src/`.

### 5. Vulnerable versus secure implementation

See the comparison table above and the nine topic notes. Every difference is backed by a test that fails on the insecure version.

### 6. Testing and verification

54 tests pass across 18 files. The worked solution adds 6 tests. They prove modelled API decisions, not real infrastructure behaviour.

### 7. Trade-offs and real-world context

Strict inventories need automation or they rot. Per-client rate state needs a shared store across replicas. Cost models are approximations; measure them against real queries. Disabling introspection helps internal APIs but is not authorization. Webhook verification formats differ by provider, so use their maintained libraries.

### 8. Common mistakes

Trusting the gateway; returning stored objects; client-chosen sort fields; documents that drift from deployment; unsigned webhooks; unbounded batches; tokens in URLs; reflection left on in production.

### 9. Exercises and challenges

See [exercises/README.md](exercises/README.md) and the [worked solutions](../../solutions/learning-path/README.md).

### 10. Knowledge check

1. Why can't a gateway enforce object-level authorization?
2. Why is a sort column different from a search value?
3. Why does a valid webhook signature still allow replay?
4. Why is a global rate counter worse than per-client buckets?
5. What do these tests prove, and what do they not prove?

### 11. Cleanup

No servers or files are created. Remove experiment scripts and local `.env` files; never commit real tokens, hosts or webhook secrets.

### 12. Completion

Implemented and tested. Record learner completion in [progress.md](../../docs/progress/progress.md).

## Navigation

- [Learning path](../README.md)
- [Previous stage: Stage 08](../08-browser-security/README.md)
- [Next stage: Stage 10](../10-database-security/README.md)
- [Topic notes index](topics/README.md)
- [Diagram index](diagrams/README.md)
- [Curriculum Stage 09](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-09--rest-api-security)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
- [Progress](../../docs/progress/progress.md)
