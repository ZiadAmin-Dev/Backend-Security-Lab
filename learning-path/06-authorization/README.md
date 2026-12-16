# Stage 06 — Authorization and Access Control

**Status:** Published — tests run; learner completion not recorded.
**Goal:** Ensure authenticated users can access only the resources, actions and fields they are permitted to use.
**Prerequisites:** [Stage 01](../01-web-and-network-foundations/README.md), [Stage 03](../03-threat-modeling/README.md), [Stage 04](../04-authentication/README.md), [Stage 05](../05-sessions-and-tokens/README.md).
**Estimated time:** 150–180 minutes.

## Secure versus insecure — the core idea

We build **two versions of every important decision** in this stage. That is not because one file is "good" and the other "bad" — it is because a security theory only becomes real when you can point at the exact line that breaks it and the exact line that fixes it. The insecure file shows the root cause in isolation; the secure file shows the mitigation with its assumptions exposed.

The theory behind every pair is the same:

1. **Find the trust boundary.** An object id, a role string, a header or a cache key is a claim, not a fact. The server must decide what it means.
2. **Name the root cause, not the symptom.** "Bob saw Alice's order" is a symptom. "The lookup filtered by id only" is the root cause.
3. **State attacker capability.** Change an id, guess a path, swap a verb, add a field, wait for a revocation, borrow a service's privilege.
4. **Explain the mitigation mechanism.** Scoped queries, named permissions, allowlists, epochs, re-checks and paired caller/service checks — and *why* each breaks the attack.
5. **Admit the limits.** In-memory stores, one process, no real gateway or broker, no cross-service locks. No control is complete.
6. **Show the proof.** The test that fails on the insecure version and passes on the secure one.

| Topic | Insecure file | Secure file | Root cause in one line | Topic note |
|---|---|---|---|---|
| Models | failing-open helper (note 01) | `models.ts` | Unknown role or rule fails open | [01 — Models](topics/01-access-control-models.md) |
| BOLA / IDOR | `insecureObjectAccess.ts` | `ownership.ts` | Id trusted without an ownership filter | [02 — BOLA/IDOR](topics/02-bola-idor.md) |
| BFLA | `insecureFunctionAccess.ts` | `functionAuthz.ts` | Verb or guessed path reaches a function with no role check | [03 — Function level](topics/03-function-level.md) |
| BOPLA | `insecurePropertyAccess.ts` | `fieldAuthz.ts` | Storage shape used as the API shape | [04 — Property level](topics/04-property-level.md) |
| Tenant isolation | `insecureTenant.ts` | `tenant.ts` | Tenant context dropped from a key or a job | [05 — Tenant isolation](topics/05-tenant-isolation.md) |
| Enforcement | route-only check (note 06) | `enforcement.ts` | A check that cannot see the object is treated as sufficient | [06 — Enforcement points](topics/06-enforcement-points.md) |
| Freshness / races | `insecureFreshness.ts` | `freshness.ts` | Cached decision never invalidated; check and use split by an await | [07 — Freshness and races](topics/07-freshness-races.md) |
| Delegation | `insecureDelegation.ts` | `delegation.ts` | A privileged service lends its authority to any caller | [08 — Delegation](topics/08-delegation.md) |

Read the stage README for the map and the shared theory; open a topic note when you want the full explanation of one pair. This two-layer shape is recorded in [ADR-0010](../../docs/design-decisions/ADR-0010-two-layer-stage-documentation.md).

## 1. Stage Overview

This stage teaches how to enforce access after authentication succeeds. It matters because a valid identity says nothing about what that identity may do. After it, the learner can place checks at the action, object, property and tenant levels and explain where each one must live.

## 2. Prerequisites

Stage 01 for HTTP methods and headers; Stage 03 for trust boundaries; Stage 04 for identity and Stage 05 for the session/token context that supplies the principal. Token validation itself is not repeated here — this stage begins with a trusted identity.

## 3. Learning Objectives

- Compare RBAC, ABAC, ReBAC, ACL and policy-based authorization; apply least privilege, deny by default and separation of duties.
- Explain BOLA/IDOR, BFLA, BOPLA, horizontal and vertical escalation, mass assignment and excessive exposure by root cause.
- Enforce owner, tenant, function and field rules in a small orders API.
- Explain why random UUIDs, route middleware and client-side checks are not authorization.
- Design tenant-aware queries, collision-free cache keys and jobs that fail closed without context.
- Distinguish PEP from PDP and place coarse and fine checks at the right boundary.
- Invalidate stale cached permissions and re-check immediately before a state change.
- Prevent a privileged service from acting as a confused deputy and audit impersonation.

## 4. Topics and Subtopics

Eight topic notes carry the depth: [models](topics/01-access-control-models.md), [BOLA/IDOR](topics/02-bola-idor.md), [function level](topics/03-function-level.md), [property level](topics/04-property-level.md), [tenants](topics/05-tenant-isolation.md), [enforcement](topics/06-enforcement-points.md), [freshness](topics/07-freshness-races.md), [delegation](topics/08-delegation.md). Each explains the concept, why it matters, the failure mode, the mechanism, attacker impact, mitigation and limits.

## 5. Practical Backend Context

Eight focused secure modules and six vulnerable modules, all in memory with fake tenants, users, orders and a dummy service identity. No runtime dependency is added; field allowlists are hand-written so Stage 07 can teach full runtime validation with Zod. Diagrams are split into an [index](diagrams/README.md) and seven focused flows.

## 6. Practical Labs and Implementation Plan

Labs 1–8 map directly to the topic notes: models, object ownership, function mapping, property allowlists, tenant context, PEP/PDP layering, permission freshness and delegation. Each has a vulnerable example where meaningful, a secure implementation and negative tests. The design exercise asks the learner to place PEP/PDP responsibilities in a modular monolith and a microservice variant. Do not build one giant application.

## 7. Testing and Verification

Run `npm install`, `npm test`, `npm run typecheck`. The 48 tests across 14 files prove scoped reads, uniform denial, verb and path denial, field allowlists, tenant separation, epoch invalidation, re-check on revocation and paired caller/service checks. They prove the modelled decisions only, not real database, gateway, browser or distributed behaviour.

## 8. Common Mistakes and Misconceptions

Assuming authentication is authorization; treating a UUID as access control; checking only in HTTP middleware; trusting a client-supplied role or tenant; reusing one cache key across tenants; trusting an internal network location; caching a decision without invalidating on revocation; letting a service use its own power for an unauthorized caller.

## 9. References

[OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [OWASP API Security Top 10:2023](https://owasp.org/API-Security/editions/2023/en/0x11-t10/) (API1, API3, API5), [NIST SP 800-162](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-162.pdf), [OWASP ASVS 5.0.0](https://asvs.owasp.org/) and the [stage references](references.md).

## Lesson

### 1. Motivation and problem

A developer adds a login check to every route and calls the API secure. A customer changes an order id, guesses an export endpoint, adds `role: admin` to a profile update, and reads a receipt cached by another tenant. Each request was authenticated. None was authorized.

### 2. Mental model

Authorization is a decision made at a boundary: subject, action, object and environment go in; allow or deny comes out. The decision can be stored as roles, attributes, relationships or per-object grants. It must be enforced where the object is known, and it must still be true at the moment the action is applied.

### 3. Technical explanation

Object-level checks scope the query and project the response. Function-level checks map every verb and path to a named permission and deny what cannot be named. Property-level checks allowlist writable and readable fields. Tenant context must reach the query, the cache key and the worker. PDP evaluates rules; PEP stops the request. Cached decisions carry a generation that revocation invalidates, and check and use must sit in one critical section. A service being trusted does not make its caller trusted.

### 4. Practical backend example

Secure modules: [models.ts](examples/secure/src/models.ts), [ownership.ts](examples/secure/src/ownership.ts), [functionAuthz.ts](examples/secure/src/functionAuthz.ts), [fieldAuthz.ts](examples/secure/src/fieldAuthz.ts), [tenant.ts](examples/secure/src/tenant.ts), [enforcement.ts](examples/secure/src/enforcement.ts), [freshness.ts](examples/secure/src/freshness.ts), [delegation.ts](examples/secure/src/delegation.ts). Vulnerable comparisons are in `examples/vulnerable/src/`.

### 5. Vulnerable versus secure implementation

See the comparison table above and the eight topic notes. Every difference is backed by a test that fails on the insecure version.

### 6. Testing and verification

48 tests pass across 14 files. They prove lab behaviour, not real-provider, real-database or distributed behaviour.

### 7. Trade-offs and real-world context

RBAC is simple but coarse; ABAC and ReBAC express fine-grained rules but need good attributes and data. Central policy services give consistency and add a network dependency. Caching improves latency and complicates revocation. Per-object checks are precise and must be remembered everywhere — scope the data layer to reduce that burden.

### 8. Common mistakes

Skipping the object check after a route check; trusting client roles and tenant ids; delimiter cache keys; forgetting to invalidate on privilege changes; assuming "internal" means "authorized".

### 9. Exercises and challenges

See [exercises/README.md](exercises/README.md) and the [worked solutions](../../solutions/learning-path/README.md).

### 10. Knowledge check

1. Why is a random UUID not an authorization control?
2. Why do route middleware and a domain guard both matter?
3. What is the difference between a write allowlist and a read allowlist?
4. Why bump an epoch instead of deleting cached entries?
5. What do the tests prove, and what do they not prove?

### 11. Cleanup

No servers or files are created. Remove experiment scripts and local `.env` files; never commit real tenant ids, credentials or audit data.

### 12. Completion

Implemented and tested. Record learner completion in [progress.md](../../docs/progress/progress.md).

## Navigation

- [Learning path](../README.md)
- [Previous stage: Stage 05](../05-sessions-and-tokens/README.md)
- [Next stage: Stage 07](../07-input-validation-and-injection/README.md)
- [Topic notes index](topics/README.md)
- [Diagram index](diagrams/README.md)
- [Curriculum Stage 06](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-06--authorization-and-access-control)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
- [Progress](../../docs/progress/progress.md)
