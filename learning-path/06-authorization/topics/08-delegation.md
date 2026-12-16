# 08 — Delegation, confused deputy and service authorization

## 1. The Problem

A reporting service is allowed to read every order so it can build dashboards. A customer asks it to export a list of orders by id. The service uses its own powerful credential, checks nothing about the caller, and returns another tenant's orders. The customer never had that access — they borrowed it from a **confused deputy**.

The same pattern appears when `X-User-Id` is trusted as identity, or when support staff impersonate a user with no explicit grant and no audit record.

## 2. The Concept

A **confused deputy** is a component with authority that is tricked into using it for someone who lacks that authority. The fix is to carry the *caller's* authorization alongside the service's own. Both must allow the action:

- the service needs a grant for `report:export`;
- the caller must be entitled to each object being returned.

Two related rules:

- **Identity is not a header.** `X-User-Id`, a query parameter or an internal IP address is data supplied by the caller. The principal must come from a verified session or token context (Stages 04–05). "Internal" is a network location, not a permission.
- **Impersonation is a privileged action.** It needs an explicit grant, a purpose and an audit record naming the actor and the target. Otherwise any incident becomes unattributable.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureDelegation.ts`](../examples/vulnerable/src/insecureDelegation.ts):

```ts
export function exportOrders(orderIds: readonly string[]): unknown[] {
  return orderIds.map((id) => orders.get(id)); // no caller, no check
}
export function resolveCaller(headers: Readonly<Record<string, string>>): string {
  return headers['x-user-id'] ?? 'anonymous'; // attacker picks the identity
}
```

Why it fails: the service exports with its own authority, and the header decides who the caller is. There is no audit trail, so an abuse is invisible afterwards.

## 4. Secure Solution

[`examples/secure/src/delegation.ts`](../examples/secure/src/delegation.ts) requires both authorities:

```ts
if (!service.allowedActions.includes('report:export')) throw new ForbiddenError('Forbidden');
for (const id of orderIds) {
  const order = orders.find((candidate) => candidate.id === id);
  if (order === undefined || !callerMayRead(caller, order)) throw new ForbiddenError('Forbidden');
  exported.push({ id: order.id, totalCents: order.totalCents });
}
```

- The service checks its own grant first. A service with no grant cannot export, even for an entitled caller.
- `callerMayRead` is supplied by the caller's own policy, so the service cannot silently widen it.
- `auditLog()` records the actor, the service and the requested ids for every successful export.
- `resolvePrincipal` ignores headers entirely and reads only the verified context. No context means denial.
- `impersonate` requires `global-admin`, a reason of at least eight characters, and returns an audit record naming both identities.

## 5. Verification

[`examples/secure/tests/delegation.test.ts`](../examples/secure/tests/delegation.test.ts) proves that a caller cannot borrow the service's power to read another tenant, a service without its own grant is refused, a spoofed header is ignored, and impersonation needs a grant and a reason. The vulnerable tests show the export and header spoofing succeeding.

**Key takeaways:** pass caller authorization through every deputy; verify service identity and grant it least privilege; never trust identity headers or network location; audit privileged delegation. Stage 19 revisits service identity across distributed systems.

Diagram: [07 — Delegation](../diagrams/07-delegation.md). Sources: [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [OWASP Multi Tenant Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html).
