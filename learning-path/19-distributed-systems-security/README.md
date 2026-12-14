# Stage 19 — Advanced Backend and Distributed Systems Security

**Status:** Planned — no lessons are implemented yet.

## 1. Stage Overview

This stage teaches security across multiple services, databases, caches, workers, and message brokers. It matters because controls that work in one process often fail at a service boundary. The stage relates to service identity, mTLS, internal authorization, event security, cache and Redis security, and distributed consistency. After completing it, the learner can identify trust boundaries in a distributed backend and design controls that remain effective when components communicate asynchronously.

## 2. Prerequisites

- [Stage 05](../05-sessions-and-tokens/README.md) — tokens and keys.
- [Stage 06](../06-authorization/README.md) — authorization models and context.
- [Stage 10](../10-database-security/README.md) — data-layer isolation.
- [Stage 15](../15-infrastructure-security/README.md) — runtime and network boundaries.

## 3. Learning Objectives

- Define service identity and explain service-to-service authentication and authorization.
- Explain mTLS, certificate validation and rotation, and Zero Trust assumptions.
- Distinguish API gateway responsibilities from service-level enforcement.
- Propagate user identity and tenant context across calls and events safely.
- Explain regional isolation, cache/database boundary mismatches, and eventual consistency with stale permissions.
- Secure producers, consumers, topics, queues, schemas, and dead-letter queues.
- Explain event forgery, replay, duplicate messages, and outbox/inbox security.
- Apply Redis network isolation, ACLs, TLS, command restrictions, and safe key design.
- Implement distributed revocation, rate limiting, secret rotation, and worker identity.
- Verify cross-service authorization with local tests.

## 4. Topics and Subtopics

**Service identity and boundaries.** Service identity is not network location. Mutual TLS and signed service tokens authenticate callers; internal authorization decides what each caller may do. Zero Trust questions implicit internal trust. Gateways can enforce coarse rules but services must enforce their own.

**Context and data.** User identity, tenant context, and authorization decisions must travel with the request or event. Caches and databases are separate boundaries; a key safe in one layer may leak in another. Eventual consistency means permissions can be stale.

**Cache and Redis security.** Cross-user and cross-tenant key leakage, key collisions, shared caches, private versus shared cache responses, `Cache-Control` and `Vary`, web cache poisoning, cache deception, unkeyed input, unsafe invalidation, Redis exposure, protected mode, ACLs, dangerous commands, TLS, persistence, replication, Pub/Sub, Lua considerations, sessions and tokens in Redis, distributed rate-limit keys, cache stampedes, and consistency across instances.

**Messaging and workers.** Unauthorized producers and consumers, event forgery and replay, message schema validation, poison messages, dead-letter queues, sensitive data in events, topic/queue permissions, outbox/inbox data, worker identity, and secret rotation across services.

## 5. Practical Backend Context

Use two local services (Core and Order), a local Redis or mock cache, a message broker or mock queue, and a disposable database. Use fake identities and tenant context. Do not connect to real brokers or cloud metadata.

## 6. Practical Labs and Implementation Plan

- **Lab 1 — Service identity:** no credentials versus a service token or mTLS mock; verify internal authorization at the service.
- **Lab 2 — Context propagation:** tenant context across HTTP calls and events; demonstrate a cross-tenant leak and its fix.
- **Lab 3 — Cache isolation:** tenant-aware keys, `Vary: Origin` where relevant, poisoned cache entries, and stale permission invalidation.
- **Lab 4 — Messaging:** unauthorized producer, forged event, replay, schema validation, poison message, and DLQ handling.
- **Design exercise:** map every trust boundary and state which service enforces each control.

## 7. Testing and Verification

Test cross-service calls without credentials, with wrong service identity, and with valid identity but insufficient permission. Verify tenant isolation in cache and database, event replay rejection, schema rejection, and permission invalidation. Explain what local tests cannot prove about production topology.

## 8. Common Mistakes and Misconceptions

- Treating an internal network as authorization.
- Relying only on gateway rules.
- Omitting tenant context from cache keys.
- Trusting event producers without validation.
- Ignoring stale permissions under eventual consistency.
- Sharing one service credential across all services.

## 9. References

- [Redis Security](https://redis.io/docs/latest/operate/oss_and_stack/management/security/) — Redis exposure and ACLs.
- [Kubernetes security overview](https://kubernetes.io/docs/concepts/security/overview/) — workload and policy context.
- [NIST SSDF 1.1](https://csrc.nist.gov/pubs/sp/800/218/final) — process practices.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — verification requirements.

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 19](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-19--advanced-backend-and-distributed-systems-security)
- [Progress](../../docs/progress/progress.md)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
