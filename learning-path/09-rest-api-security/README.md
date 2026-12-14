# Stage 09 — REST API Security

**Status:** Planned — no lessons are implemented yet.

## 1. Stage Overview

This stage teaches how to protect API endpoints, resources, operations, and data exposed to clients and services. It matters because APIs expose more entry points than pages and are often consumed by automation. After completing it, the learner can inventory an API, enforce authentication and authorization, validate requests and responses, bound resource use, and handle errors consistently.

## 2. Prerequisites

- [Stage 01](../01-web-and-network-foundations/README.md) — HTTP semantics.
- [Stage 06](../06-authorization/README.md) — object, function, and property authorization.
- [Stage 07](../07-input-validation-and-injection/README.md) — validation boundaries.

## 3. Learning Objectives

- Build and maintain an API inventory including versions, deprecated endpoints, and debug routes.
- Apply authentication and authorization at endpoint, object, property, and function levels.
- Validate request bodies strictly and select response fields explicitly.
- Implement bounded pagination, rate limits, and cost-based limits.
- Produce consistent error responses that do not leak internals.
- Secure GraphQL depth/complexity, WebSocket origins, gRPC metadata, webhook signatures, and gateway boundaries.
- Explain API gateway responsibilities versus service-level enforcement.
- Verify resource limits and authorization behavior with tests.

## 4. Topics and Subtopics

**API foundations.** Inventory, versioning, method semantics, transport security, request and response validation, authentication, error responses, and sensitive data exposure. Deprecated versions and debug endpoints are part of the attack surface.

**Security design.** Resource, object, property, and function-level authorization; request body allowlisting; response field selection; safe filtering and sorting; gateway versus service enforcement; third-party consumption; OpenAPI documentation as an inventory tool.

**Advanced API types and abuse.** GraphQL depth and complexity limits, WebSocket origin checks, gRPC metadata handling, webhook signature verification, service-to-service authentication, unbounded resource consumption, pagination abuse, expensive queries, and upload/download quotas. Schema abuse includes unexpected fields and mass assignment.

## 5. Practical Backend Context

Use a local REST service with customers, orders, and admin routes, plus a mocked webhook receiver. Add a small GraphQL endpoint and a WebSocket route for comparison. Keep all data fake and services on loopback.

## 6. Practical Labs and Implementation Plan

- **Lab 1 — Inventory and validation:** document endpoints, then apply strict request schemas and response field selection.
- **Lab 2 — Authorization:** object, function, and property-level checks on orders and admin routes.
- **Lab 3 — Resource abuse:** unbounded queries, pagination abuse, rate limits, and cost-based limits.
- **Lab 4 — Alternative API styles:** GraphQL depth limits, WebSocket origin checks, and webhook signature verification.
- **Design exercise:** decide which controls belong at the gateway and which must be enforced in the service.

## 7. Testing and Verification

Test authentication and authorization on every protected route, unexpected fields, oversized pages, expensive sorts, rate-limit thresholds, webhook replay and bad signatures, and consistent error bodies. Verify that gateway rules are not the only control. Explain which behavior a test proves and which requires manual review.

## 8. Common Mistakes and Misconceptions

- Trusting a gateway to enforce object-level authorization.
- Returning whole database objects including sensitive fields.
- Allowing clients to choose sort fields arbitrarily.
- Treating a documented API as an accurate inventory.
- Accepting webhooks without signature verification.
- Omitting limits on GraphQL query depth.

## 9. References

- [OWASP API Security Top 10:2023](https://owasp.org/API-Security/editions/2023/en/0x11-t10/) — API risk map.
- [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html) — REST-specific guidance.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — verification requirements.

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 09](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-09--rest-api-security)
- [Progress](../../docs/progress/progress.md)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
