# 02 — BOLA and IDOR

## 1. The Problem

An orders API exposes `GET /api/orders/1234`. A customer changes `1234` to `1235` and sees somebody else's order — with a name, address and internal fraud note. Nothing was "hacked": the request was well formed, the user was logged in, and the server simply looked up the id it was given.

This is **Broken Object Level Authorization (BOLA)**, also called an **Insecure Direct Object Reference (IDOR)** when the identifier itself is the handle an attacker manipulates. OWASP ranks API1:2023 as the most common API risk.

## 2. The Concept

Object-level authorization asks: *may this user perform this action on THIS object?* It is different from function-level authorization, which asks whether the operation is reachable at all. A user may be allowed to read orders generally and still not be allowed to read a particular one.

- **Horizontal privilege escalation** — reaching a peer's data at the same level (customer to customer).
- **Vertical privilege escalation** — reaching a higher level's data or function (customer to admin).
- **IDOR** — the client-supplied key is trusted as the locator without an entitlement check. CWE-639 calls this "Authorization Bypass Through User-Controlled Key".

Random or opaque ids are often recommended, but they are **not authorization**. If the object is returned to anyone who knows the id, guessing is only a matter of time, logs or shared links. The control is the check, not the secrecy of the identifier.

A subtle OWASP note: comparing the id in the URL with the subject claim in a token only covers simple ownership. Real systems have delegates, teams and shared objects, so the decision must be made against the object's actual access rules.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureObjectAccess.ts`](../examples/vulnerable/src/insecureObjectAccess.ts):

```ts
export function getOrder(orderId: string): RawOrder | undefined {
  // No principal, no owner, no tenant. The id is the only argument.
  return orders.get(orderId);
}
```

Why it fails: the function has no notion of *who* is asking, and returns the stored object including `internalNote`. An attacker changes an id and reads another customer's data. The response also tells them the id existed, which helps further enumeration.

## 4. Secure Solution

[`examples/secure/src/ownership.ts`](../examples/secure/src/ownership.ts) makes the rule part of the lookup:

```ts
function findVisible(principal: Principal, orderId: string): OrderView | null {
  const order = records.get(orderId);
  if (order === undefined || !visibleTo(principal, order)) return null;
  return viewOf(order);
}
```

Read it slowly:

- `visibleTo` checks the tenant boundary first, then applies a policy (`isOwner`, `isTenantAdmin`, `isGlobalAdmin`). Tenant-admin power stops at the tenant line; global-admin power is a separate, explicit grant.
- Not found and not allowed both return `null`. The caller cannot distinguish the two, so the endpoint does not become an existence oracle.
- `viewOf` cherry-picks fields. Even if the store gains a secret field later, it will not appear in a response by accident.
- The raw lookup `raw()` is still scoped. There is no unscoped `findById` for another handler to misuse.
- `listVisible` runs the same filter while selecting, not after building a full list.

## 5. Verification

[`examples/secure/tests/ownership.test.ts`](../examples/secure/tests/ownership.test.ts) checks that Alice reads her own order, cannot read Bob's, cannot distinguish forbidden from missing, and never sees internal fields. It also checks the tenant boundary for tenant admins and the separate global-admin grant. [`examples/vulnerable/tests/insecureObjectAccess.test.ts`](../examples/vulnerable/tests/insecureObjectAccess.test.ts) shows the same id change succeeding.

**Key takeaways:** scope the query, not the response; make denial uniform; project fields explicitly; do not treat unguessable ids as access control.

Diagram: [02 — BOLA](../diagrams/02-bola.md). Sources: [OWASP API1:2023](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/), [CWE-639](https://cwe.mitre.org/data/definitions/639.html).
