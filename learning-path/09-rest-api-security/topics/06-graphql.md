# 06 — GraphQL resource limits

## 1. The Problem

A GraphQL client sends a query nested 500 levels deep, asks for 99,999,999 objects, and batches 500 operations into one HTTP request. A gateway counting requests sees one call. The database sees all of them. Production also serves introspection, so the attacker can read the full schema before choosing which fields to abuse.

## 2. The Concept

GraphQL's flexibility moves work into one endpoint. Limits usually have to be added by the application, not the framework:

- **Depth** — nested objects can recurse until the server runs out of resources.
- **Amount** — `first: 99999999` is syntactically valid; a maximum must be enforced.
- **Complexity cost** — price fields so a wide query that stays within per-field limits is still refused.
- **Batching** — a list of queries or aliased fields hides many operations behind one request. Count them in the API, not at the gateway.
- **Introspection and GraphiQL** — disable in production or restrict to authorised consumers. Disabling introspection is not authorization, and field suggestions can still leak names.
- **Resolvers** — enforce authorization on both edges and nodes, and check field-level access. Possession of an id is not permission.

Timeouts and rate limits are additional layers. They must not be the only ones: a timeout may fire after the expensive work has started.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureGraphql.ts`](../examples/vulnerable/src/insecureGraphql.ts) accepts any positive depth, amount and batch size, and leaves introspection on in production.

## 4. Secure Solution

[`examples/secure/src/graphqlSafety.ts`](../examples/secure/src/graphqlSafety.ts) models the query shape:

- `validateGraphQuery` rejects queries over the depth, amount, operation, batch and complexity ceilings.
- `complexityCost` prices `depth × Σ amounts` before execution.
- `PRODUCTION_LIMITS` turns introspection off in production.
- `fieldAllowed` puts property-level authorization in the resolver layer.

## 5. Verification

[`examples/secure/tests/graphqlSafety.test.ts`](../examples/secure/tests/graphqlSafety.test.ts) checks small queries pass and deep, huge, batched and costly ones are refused. The vulnerable tests show all of them accepted.

**Key takeaways:** cap depth, amounts, operations and batches; price complexity; disable introspection in production; authorize in resolvers. Stage 13 covers business-logic abuse and idempotency.

Diagram: [06 — GraphQL](../diagrams/06-graphql.md). Sources: [OWASP GraphQL Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/GraphQL_Cheat_Sheet.html), [OWASP API4:2023](https://owasp.org/API-Security/editions/2023/en/0xa4-unrestricted-resource-consumption/).
