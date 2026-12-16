# 05 — Multi-tenant isolation

## 1. The Problem

A multi-tenant orders API serves two companies from one database. An invoice cache stores receipts under `receipt:order-1`, without a tenant in the key. Tenant B asks for that key and gets Tenant A's receipt. A background job then sends the same receipt to the wrong customer. The database query was fine; the leak happened in the cache and the worker.

Tenant isolation only holds if the boundary survives every hop: request, query, cache, queue and event.

## 2. The Concept

**Tenant context** is the identifier of the organisation whose data a request is acting on. It must travel with the request and be attached to everything derived from it.

The failure modes:

- A query without a tenant condition returns another tenant's row.
- A cache key shared across tenants returns another tenant's value.
- A delimiter-built key such as `tenant:kind:id` collides when a component contains the delimiter.
- A background job loses the tenant context and "temporarily" looks everywhere.

The secure pattern is to make it awkward to omit the context: the API takes a `TenantContext` object rather than a raw key, the tenant condition is part of the query, and a job with no tenant fails closed instead of falling back to a default. Tenant-level roles are only meaningful inside their tenant; a global role is a separate grant, not an inherited one.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureTenant.ts`](../examples/vulnerable/src/insecureTenant.ts):

```ts
function key(kind: string, id: string): string {
  return `${kind}:${id}`; // tenant id is not part of the key
}
export function readReceipt(_tenantId: string, orderId: string): unknown {
  return cache.get(key('receipt', orderId)); // the argument is ignored
}
```

Why it fails: the tenant argument is accepted and thrown away. Every tenant reads the same keys, and the job passes a placeholder tenant. The delimiter form also lets `a:b` + `order` collide with `a` + `b:order`.

## 4. Secure Solution

[`examples/secure/src/tenant.ts`](../examples/secure/src/tenant.ts) fixes each hop:

```ts
export function tenantKey(context: TenantContext, kind: string, id: string): string {
  return JSON.stringify([context.tenantId, kind, id]);
}
```

- `JSON.stringify` of an array keeps components separate, so no delimiter can be smuggled inside a value.
- `createTenantCache` accepts only a `TenantContext`. There is no method that takes a raw key, so a caller cannot bypass the prefix.
- `createTenantOrderStore.find` puts `tenantId === context.tenantId` in the lookup itself.
- `createReceiptDispatcher.dispatch` refuses a job with no tenant ("Missing tenant context") and refuses a job whose tenant does not own the order ("Forbidden"). Fail closed, never guess a default tenant.

## 5. Verification

[`examples/secure/tests/tenant.test.ts`](../examples/secure/tests/tenant.test.ts) checks that tenant B cannot read tenant A's cache entry, that structured keys do not collide, that the data query is scoped, and that a job fails without context and cannot cross tenants. The vulnerable test shows the leak and the collision directly.

**Key takeaways:** carry tenant context through every derived artefact; scope queries at the data layer; make raw keys impossible to pass; fail closed when context is missing. Cache and worker security depth is revisited in Stage 19.

Diagram: [04 — Tenant isolation](../diagrams/04-tenant.md). Sources: [OWASP Multi Tenant Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html), [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html).
