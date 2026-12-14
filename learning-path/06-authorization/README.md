# Stage 06 — Authorization and Access Control

**Status:** Planned — no lessons are implemented yet.

## 1. Stage Overview

This stage teaches how to ensure authenticated users reach only the resources, actions, and fields they are permitted to use. It matters because authentication alone says nothing about permission. The stage relates to orders APIs, admin functions, multi-tenant data, background jobs, and service-to-service calls. After completing it, the learner can enforce access at action, object, tenant, and property levels and explain where checks must live.

## 2. Prerequisites

- [Stage 04](../04-authentication/README.md) — authentication is not authorization.
- [Stage 05](../05-sessions-and-tokens/README.md) — identity context and tokens.
- [Stage 03](../03-threat-modeling/README.md) — mapping threats to requirements.

## 3. Learning Objectives

- Compare RBAC, ABAC, ReBAC, ACL, and policy-based authorization.
- Explain BOLA/IDOR, BFLA, BOPLA, mass assignment, and excessive data exposure with root causes.
- Enforce ownership, tenant, function, and field-level checks in a small orders API.
- Explain why UUIDs, middleware, and client-side checks are not authorization controls.
- Design tenant-aware queries and background-job context propagation.
- Distinguish centralized and decentralized authorization and explain PEP/PDP where useful.
- Handle stale permissions, authorization caching, TOCTOU checks, and confused deputy problems.
- Write tests for another user's resource and an administrator-only operation.

## 4. Topics and Subtopics

**Models.** RBAC attaches permissions to roles; ABAC evaluates attributes; ReBAC uses relationships; ACLs list permissions per object; policy-based systems separate decision from enforcement. Least privilege and deny by default apply to all models.

**Vulnerabilities.** BOLA occurs when an identifier is trusted without ownership checks; BFLA when a function lacks role checks; BOPLA when fields are read or written without property-level checks. Horizontal and vertical escalation, mass assignment, excessive exposure, permission inheritance, and resource hierarchies create related failures.

**Multi-tenant and distributed concerns.** Tenant context must reach queries, caches, jobs, and events. Authorization caching can preserve revoked permissions. TOCTOU occurs when a check and use are not atomic. A confused deputy uses a privileged component to perform an action for an unauthorized caller. Service-to-service authorization must not rely on network location.

**Enforcement points.** Middleware is convenient for coarse checks but cannot prove object ownership or field permission. Checks belong at the relevant security boundary: route, service, data query, and occasionally the database.

## 5. Practical Backend Context

Use a multi-tenant orders API with customers, tenant administrators, and global administrators. Include a cache, a background job that sends receipts, and a service-to-service call. Keep all data fake and all services local.

## 6. Practical Labs and Implementation Plan

- **Lab 1 — BOLA/IDOR:** access another customer's order by changing the ID, then enforce ownership-scoped lookups.
- **Lab 2 — BFLA and BOPLA:** call an admin route as a customer, then set a privileged field through mass assignment.
- **Lab 3 — Tenant isolation:** tenant-aware queries, cache keys, and job context; demonstrate a cross-tenant leak and its fix.
- **Lab 4 — Revocation and races:** stale cached permissions, TOCTOU authorization, and a confused deputy scenario.
- **Design exercise:** place PEP/PDP responsibilities in a modular monolith and in a microservice variant.

## 7. Testing and Verification

Write negative tests for another user's object, another tenant's object, a regular user on admin routes, and writes to forbidden fields. Verify consistent denial behavior without leaking whether an object exists. Test cached permission invalidation and job context. Explain that passing tests cover the modelled cases only.

## 8. Common Mistakes and Misconceptions

- Assuming authentication provides authorization.
- Treating random UUIDs as access control.
- Checking permission only in HTTP middleware.
- Trusting client-supplied tenant or role fields.
- Reusing one cache key across users or tenants.
- Assuming internal services are authorized by being internal.

## 9. References

- [OWASP API Security Top 10:2023](https://owasp.org/API-Security/editions/2023/en/0x11-t10/) — API1, API3, and API5.
- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) — access control guidance.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — verification requirements.

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 06](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-06--authorization-and-access-control)
- [Progress](../../docs/progress/progress.md)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
