# 09 — Database boundaries in distributed systems

## 1. The Problem

Three services share one database and one credential. The orders service can read the billing schema because nothing grants only one object. An event goes out without tenant or region, so a worker in another region processes it and writes across the line. "We'll rotate the password later" becomes the permanent plan.

## 2. The Concept

- **Database-per-service** is the cleaner boundary: each service owns its schema and no other service has a credential to it. Shared databases couple deployments and turn a narrow mistake into a wide one.
- **Grants** must be per service, per schema, per object. A shared credential cannot express a boundary.
- **Region** is part of the decision. A replica in another region does not make cross-region access safe.
- **Outbox/inbox events** must carry tenant and region in their envelope so a worker can enforce the same boundary the writer enforced.
- **Workers** need their own least-privilege credential and tenant context from the job, not "all rows".
- **Rotation** needs a plan: retain the previous key briefly for old backups, revoke the old credential, update every worker, and verify. Execute it before an incident.

This stage models the database half of Stage 19's distributed boundaries.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureBoundaries.ts`](../examples/vulnerable/src/insecureBoundaries.ts) lets every service read every schema, ignores region, emits context-free events and treats rotation as a no-op.

## 4. Secure Solution

[`examples/secure/src/boundaries.ts`](../examples/secure/src/boundaries.ts):

- `serviceMayRead` checks service, schema and object against explicit grants.
- `regionalBoundary` keeps region in the authorization decision.
- `sharedDatabaseRisks` names what a shared DB costs.
- `outboxEvent` carries tenant and region in headers and payload.
- `rotationReady` requires all three rotation steps.

## 5. Verification

[`examples/secure/tests/boundaries.test.ts`](../examples/secure/tests/boundaries.test.ts) proves cross-schema and cross-region refusal, the event envelope and rotation readiness. The vulnerable tests show everything allowed.

**Key takeaways:** own the schema or grant one narrow object; region and tenant travel with the data; rotation is a rehearsed plan. Stage 19 covers service identity and asynchronous boundaries in depth.

Diagram: [09 — Boundaries](../diagrams/09-boundaries.md). Sources: [OWASP Database Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Database_Security_Cheat_Sheet.html), [PostgreSQL GRANT](https://www.postgresql.org/docs/current/sql-grant.html).
