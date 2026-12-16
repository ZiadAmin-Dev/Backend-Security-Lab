# 06 — Enforcement points: PEP, PDP and layering

## 1. The Problem

A team adds a role check to every route. A new internal endpoint is added later by another service, and nobody adds the check because the route guard was never a shared component. The guard was convenient, but it was the *only* control, and it could not see which object was being touched.

Authorization fails when the decision and the enforcement are tangled into each handler.

## 2. The Concept

Two names are useful:

- **PDP (Policy Decision Point)** — the component that evaluates rules and returns allow or deny.
- **PEP (Policy Enforcement Point)** — the code that acts on the answer by stopping the request or the operation.

Separating them lets one policy be used by an HTTP route, a service method and a worker. It also makes testing possible: you test the decision rules once, then verify each enforcement point calls them.

Enforcement points come in layers:

- **Edge / middleware** — coarse checks such as "authenticated" or "has the customer role". Fast and global, but it has no idea who owns `order-123`.
- **Domain / service** — checks made with the actual object at hand. This is where BOLA is stopped.
- **Data layer** — the query itself is scoped (see [02 — BOLA](02-bola-idor.md) and [05 — Tenant isolation](05-tenant-isolation.md)).

If any layer is skipped, the others still help. Never rely on a single layer, and never rely on the client. In a microservices design, an authorization service can act as the PDP while each service remains a PEP — the network location of a caller is not a permission.

**Consistent denial** matters too: a missing rule, an explicit deny and an unknown object should produce the same external answer, with no policy details or existence hints.

## 3. Vulnerable Code

A route-only check is the common mistake:

```ts
app.get('/api/orders/:id', requireRole('customer'), (req, res) => {
  res.send(findOrder(req.params.id)); // ownership never checked
});
```

The middleware passes for every customer, so changing the id in the URL still reads another customer's order. The check exists — it simply cannot answer the question that matters.

## 4. Secure Solution

[`examples/secure/src/enforcement.ts`](../examples/secure/src/enforcement.ts) separates decision from enforcement:

```ts
export function createPdp(rules: readonly Rule[]) {
  function decide(context: DecisionContext): Decision { /* deny overrides, deny by default */ }
  return { decide };
}
export function requireRoutePermission(pdp, principal, action) { /* coarse */ }
export function requireObjectPermission(pdp, principal, action, resource) { /* fine */ }
```

- `createPdp.decide` evaluates every matching rule; an explicit deny wins immediately, and no match returns `default-deny`.
- `requireRoutePermission` is the coarse edge check. The test intentionally shows it passing for any order, because it holds no object.
- `requireObjectPermission` runs inside the service with the real record and is the check that turns a BOLA into a refusal.
- `authorizeBoth` and `guard` make the pair hard to forget. `guard` runs the checks before the service work in the same call.
- Every failure throws the same `ForbiddenError('Forbidden')`. No rule id, object existence or policy hint escapes.

## 5. Verification

[`examples/secure/tests/enforcement.test.ts`](../examples/secure/tests/enforcement.test.ts) proves that the route guard alone is insufficient, the object guard blocks another user's order, unknown actions get `default-deny`, and `guard` runs both checks before returning service data.

**Key takeaways:** keep decision and enforcement separate; use coarse and fine checks together; put the object check where the object is known; make all denials look alike; a service's location is not authorization.

Diagram: [05 — Enforcement points](../diagrams/05-enforcement.md). Sources: [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [OWASP API5:2023](https://owasp.org/API-Security/editions/2023/en/0xa5-broken-function-level-authorization/).
