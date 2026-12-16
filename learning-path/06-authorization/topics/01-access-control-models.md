# 01 — Access control models

## 1. The Problem

Two developers argue about a permission. One says "check the role". The other says "check who owns the document". They implement both, but the first check runs in HTTP middleware and the second runs in a service — and they disagree about what "admin" means. A user gets access in one path and is refused in another. Nobody can explain why, because the rule lives in five places.

An authorization *model* is the agreement about where the rule lives. Without choosing one, every endpoint invents its own, and "deny by default" becomes "whatever the code happened to do".

## 2. The Concept

Authorization is the process of deciding whether a requested action is approved for a specific entity. Authentication answers "who are you?"; authorization answers "what may you do?". A valid login is not a permission.

Four common models:

- **RBAC (Role-Based Access Control)** — permissions are attached to roles; users are assigned roles. Roles may inherit from other roles. Simple to start, but large systems suffer "role explosion" and coarse decisions.
- **ABAC (Attribute-Based Access Control)** — the decision uses attributes of the subject, the object and the environment: department, sensitivity, time of day. This supports fine-grained least privilege.
- **ReBAC (Relationship-Based Access Control)** — the decision uses the relationship between subject and object: "the user who created this document", "a member of this folder". Natural for shared data.
- **ACL (Access Control List)** — each object carries its own list of who may do what. Precise per object, harder to audit globally.

**Policy-based authorization** separates the *decision* from the *enforcement*: a policy engine evaluates rules (a PDP), and the calling code enforces the result (a PEP). See [06 — Enforcement points](06-enforcement-points.md).

Three rules apply to every model:

- **Least privilege** — grant only what the task needs, horizontally (same level, different data) and vertically (different power).
- **Deny by default** — if nothing matched, refuse. Never let an unknown role or missing rule become "allow".
- **Separation of duties** — some combinations of roles must never be held together, such as requesting and approving the same payment.

Permission inheritance is convenient and risky: a parent role's power flows to children, so adding one permission to a parent silently changes many users.

## 3. Vulnerable Code

A failing-open helper is enough to break every model:

```ts
const ROLES: Record<string, string[]> = { customer: ['order:read'] };

function may(role: string, permission: string): boolean {
  // Unknown role or missing rule returns true. The system fails open:
  // a typo or an attacker-supplied role name becomes full access.
  return ROLES[role]?.includes(permission) ?? true;
}
```

An attacker who can influence the role string simply sends a name the map does not contain. The same mistake appears when a route checks `if (role !== 'customer') return 'admin'` — any unexpected value becomes privileged.

## 4. Secure Solution

[`examples/secure/src/models.ts`](../examples/secure/src/models.ts) implements all four models with the same default:

```ts
function permits(roles: readonly string[], permission: string): boolean {
  if (hasConflict(roles)) return false;
  return permissionsForRoles(roles).has(permission);
}
```

Read the details:

- `permissionsForRoles` walks role inheritance with a `visited` set. A cycle terminates; an unknown role grants nothing.
- `hasConflict` checks separation-of-duty sets. Holding `requester` and `approver` cancels `order:approve` rather than adding power.
- `decideAbac` collects allow rules but returns immediately on an explicit deny. No matching rule means `deny`.
- `createRebac.check` walks stronger relations (`owner` implies `editor` implies `viewer`) and parent resources, again with cycle protection.
- `createAcl.check` looks up a permission on a *specific* object, so a grant on `doc-1` never touches `doc-2`.

## 5. Verification

[`examples/secure/tests/models.test.ts`](../examples/secure/tests/models.test.ts) proves: inheritance works, cycles terminate, unknown roles are refused, conflicting roles cancel approval, an explicit ABAC deny beats an allow, empty policies deny, revoked relationships stop working, and ACL grants stay on their own object.

**Key takeaways:** choose a model deliberately; deny by default in all of them; treat inheritance and relationships as places where access grows silently; keep the decision logic in one reusable component.

Diagram: [01 — Models](../diagrams/01-models.md). Sources: [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [NIST SP 800-162](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-162.pdf).
