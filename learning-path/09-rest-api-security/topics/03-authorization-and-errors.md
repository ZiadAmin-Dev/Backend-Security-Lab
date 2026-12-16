# 03 — API authorization and consistent errors

## 1. The Problem

A gateway checks that the caller has a session and lets the request through. The service fetches `/orders/o2` by id and returns it — Bob's order to Alice. When Alice asks for a non-existent id the API says 403, so she can now tell which ids exist. The gateway did its job; the API never did its own.

## 2. The Concept

OWASP API1 (BOLA), API3 (BOPLA) and API5 (BFLA) all apply to APIs, but the control has an API-specific shape:

- **Gateway** — central, coarse, good for "authenticated?" and "does this role ever call this route?". It cannot know object ownership or field permissions.
- **Service** — checks the specific object and field with the data in hand. Every endpoint invokes it; a route the gateway forgot is still protected.
- **Resource / function / object / property levels** — separate questions. Being allowed to read orders is not being allowed to read *this* order or its `internalNote`.

Error behaviour matters too. Use `401` for an unauthenticated caller and `403` for an authenticated one who lacks permission. For somebody else's object, return `404` — the same answer as a missing object — so the endpoint is not an existence oracle. Keep the body generic: no route name, object id or policy detail.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureApiAuthz.ts`](../examples/vulnerable/src/insecureApiAuthz.ts) treats `gatewayOnly(true)` as sufficient, fetches the order by id alone, and returns 403 for an existing object versus 404 for a missing one.

## 4. Secure Solution

[`examples/secure/src/apiAuthz.ts`](../examples/secure/src/apiAuthz.ts):

- `gatewayAllows` is the coarse layer, explicitly documented as insufficient on its own.
- `serviceAllows` checks the route role, then the tenant wall, then ownership. Failures are `401`, `403` or `404`.
- `readableFields` selects response fields by role, so a customer never sees `internalNote`.
- `errorBody` has one fixed message per status. Nothing about the object leaks.

This composes Stage 06's authorization models into API routes; the new lesson is *where* the checks live and *how* denials look on the wire.

## 5. Verification

[`examples/secure/tests/apiAuthz.test.ts`](../examples/secure/tests/apiAuthz.test.ts) proves a gateway pass is not object authorization, that tenant boundaries hold, and that status codes are uniform. The vulnerable tests show the BOLA and the existence oracle.

**Key takeaways:** gateway for coarse checks, service for object and field checks; 401 vs 403 vs 404; one generic message per status. Stage 06 explains the underlying models; Stage 15 covers deployment-level gateway configuration.

Diagram: [03 — Authorization](../diagrams/03-authorization.md). Sources: [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html).
