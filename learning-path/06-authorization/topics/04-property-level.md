# 04 — Property-level authorization (BOPLA)

## 1. The Problem

A user edits their profile. The form has two fields — display name and email — but the API accepts the whole object. The attacker sends `role: "admin"` and `isAdmin: true` along with the normal fields, and the server stores all of it. Later, a GET returns the entire stored record, exposing the tenant id and internal flags.

OWASP API3:2023, **Broken Object Property Level Authorization**, combines what used to be called mass assignment and excessive data exposure. The root cause is the same: the storage shape was used as the API shape.

## 2. The Concept

Two directions need separate decisions:

- **Writing** — which fields may the caller change? Mass assignment happens when a binder copies arbitrary request keys onto an internal object. An allowlist of writable fields is the recommended fix; a blocklist is fragile because a new sensitive field becomes bindable by default.
- **Reading** — which fields may this viewer see? Returning a whole object exposes fields that were never meant for that caller. Cherry-pick the response fields, and make the set depend on the viewer where needed.

This is property-level authorization, not object-level authorization. Passing the object check does not grant permission to every field of the object. Both checks must hold.

`"role": "admin"` in a request is a claim, not a permission. It must never be written from client input during ordinary profile updates.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecurePropertyAccess.ts`](../examples/vulnerable/src/insecurePropertyAccess.ts):

```ts
export function applyUpdate(profile: Profile, changes: Record<string, unknown>): Profile {
  return { ...profile, ...changes }; // every client key wins
}
export function render(profile: Profile): Profile {
  return profile; // the stored shape is the response
}
```

Why it fails: spreading caller input over the stored object lets privileged fields through, and returning the object leaks everything. A field added to `Profile` next month changes the API's behaviour without anyone editing the endpoint.

## 4. Secure Solution

[`examples/secure/src/fieldAuthz.ts`](../examples/secure/src/fieldAuthz.ts) uses two allowlists:

```ts
const WRITABLE = new Set<string>(['displayName', 'email']);

for (const [key, value] of Object.entries(input)) {
  if (!WRITABLE.has(key)) continue;
  if (typeof value !== 'string') continue;
  if (key === 'displayName') result.displayName = value;
  if (key === 'email') result.email = value;
}
```

Read the rest of the module:

- We copy into *known properties explicitly* rather than spreading the input. A key named `__proto__` or `role` is simply ignored.
- `applyProfileUpdate` checks object ownership first. Allowing only safe fields does not grant permission to edit somebody else's profile.
- `baseView` cherry-picks the response. `publicView` never includes role flags; `renderFor` adds `role` only for tenant admins and still hides `isAdmin` and `tenantId`.
- Reading a field is treated as an authorization decision, not a display detail.

Full runtime schema validation with Zod belongs in Stage 07; this module teaches the allowlist idea without a dependency.

## 5. Verification

[`examples/secure/tests/fieldAuthz.test.ts`](../examples/secure/tests/fieldAuthz.test.ts) proves that `role` and `isAdmin` in a request are ignored, a `__proto__` key has no effect, no view contains internal fields, an admin sees a role a customer does not, and editing another profile is refused. The vulnerable tests show the same writes and reads succeeding.

**Key takeaways:** allowlist writable fields; project response fields; check the object before the fields; prefer allowlists over blocklists so new fields fail closed.

Diagram: [03 — BFLA and BOPLA](../diagrams/03-bfla-bopla.md). Sources: [OWASP API3:2023](https://owasp.org/API-Security/editions/2023/en/0xa3-broken-object-property-level-authorization/), [OWASP Mass Assignment Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html).
