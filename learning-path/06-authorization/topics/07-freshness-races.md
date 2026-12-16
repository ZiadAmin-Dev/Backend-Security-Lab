# 07 — Stale permissions and check/use races

## 1. The Problem

An administrator's access is revoked at 10:00. A cached decision from 09:59 still says "allow", so their next request succeeds. In a second incident, a refund service checks "may this user refund?", awaits a database call, and refunds anyway — but the role was removed during that await. Both systems checked authorization. Both used an old answer.

The authorization decision must be as fresh as the state it depends on, and it must stay true until the action is applied.

## 2. The Concept

**Authorization caching** speeds up repeated decisions but creates a copy of the truth. When permissions change — role removal, password reset, privilege change, termination — every copy must be invalidated. Stage 05 covered revoking sessions after a privilege change; the same stale-access bug appears in permission caches.

Use a **generation counter (epoch)** per principal: cache entries record the epoch they were computed in. Revocation bumps the epoch, so a stale entry can never match again. A late write cannot resurrect an old allow.

**TOCTOU** means *time-of-check to time-of-use*: the state is checked, then used later, after it changed. In Node.js the gap often appears at an `await`, a queue hand-off or a database round trip. The mitigation is to make check and use one operation: hold a short critical section, re-check immediately before the mutation, and apply it there. Locks across processes are harder and belong to Stage 13/19; this lesson shows the single-process shape.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureFreshness.ts`](../examples/vulnerable/src/insecureFreshness.ts):

```ts
if (!can(principalId, 'order:refund')) throw new Error('Forbidden');
await Promise.resolve(); // a real async call sits here
onGap?.();               // state changes during the gap
orders.set(orderId, 'refunded'); // acts on the old decision
```

`revokeAll` clears the permission table but never touches `decisions`, so a cached allow survives. There is no re-check after the gap, so a revocation during it is invisible.

## 4. Secure Solution

[`examples/secure/src/freshness.ts`](../examples/secure/src/freshness.ts) fixes both:

```ts
function invalidate(principalId: string): void {
  epochs.set(principalId, (epochs.get(principalId) ?? 0) + 1);
}
// ...
const hit = cache.get(key);
if (hit !== undefined && hit.epoch === epoch) return hit.allow;
return source.can(principal.id, action); // miss or stale: ask the source
```

`refund` then uses a small async mutex (`createMutex`) and checks twice:

```ts
return mutex.runExclusive(async () => {
  if (!source.can(principal.id, 'order:refund')) throw new ForbiddenError('Forbidden');
  await Promise.resolve();
  onBeforeApply?.();
  if (!source.can(principal.id, 'order:refund')) throw new ForbiddenError('Forbidden');
  record.status = 'refunded';
});
```

The second check happens immediately before the write, inside the critical section. The decision cannot go stale between check and use. `createPermissionSource` stands in for the authoritative store; the cache must never become more authoritative than it.

## 5. Verification

[`examples/secure/tests/freshness.test.ts`](../examples/secure/tests/freshness.test.ts) shows a cached allow surviving revocation until `invalidate`, then refusing; a refund refused when the role is revoked during the gap; a valid refund completing; and a principal who never had permission being refused. The vulnerable tests show both attacks succeeding.

The tests use a lab hook to create the gap deterministically. They prove the modelled case only — a distributed lock or a cross-service decision needs the designs in Stage 19.

**Key takeaways:** invalidate cached decisions on every permission change; use epochs so stale entries cannot match; re-check immediately before acting; keep check and use in one critical section.

Diagram: [06 — Freshness and races](../diagrams/06-freshness.md). Sources: [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [CWE-367 (TOCTOU)](https://cwe.mitre.org/data/definitions/367.html).
