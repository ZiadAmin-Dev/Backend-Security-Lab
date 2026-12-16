/**
 * Authorization models, side by side.
 *
 * Pull up a chair. An authorization model is just a way of answering one
 * question: "given this identity, this action and this object, may it happen?"
 * There are four common ways to store the answer, and none of them is magic.
 * Every one of them must still deny by default when nothing matches.
 *
 * These are small, in-memory implementations. They exist so you can see the
 * decision being made, not so you can copy them into production. Real systems
 * put the decision behind a policy engine or a service (see enforcement.ts).
 */

/** The identity is already authenticated. We do not trust fields the client sent. */
export interface Principal {
  readonly id: string;
  readonly tenantId: string;
  readonly roles: readonly string[];
  readonly attributes?: Readonly<Record<string, string | number | boolean>>;
}

export interface RoleDefinition {
  readonly permissions: readonly string[];
  /** Other roles whose permissions are inherited. Inheritance multiplies power. */
  readonly inherits?: readonly string[];
}

export interface RbacOptions {
  /** Roles that must never be held at the same time (separation of duties). */
  readonly conflictingRoleSets?: readonly (readonly string[])[];
}

export function createRbac(
  definitions: Readonly<Record<string, RoleDefinition>>,
  options: RbacOptions = {},
) {
  function permissionsForRoles(roles: readonly string[]): Set<string> {
    const result = new Set<string>();
    const visited = new Set<string>();

    function walk(role: string): void {
      // A cycle in the role graph must not spin forever. If we have been here
      // already, every permission reachable from here was already collected.
      if (visited.has(role)) return;
      visited.add(role);
      const definition = definitions[role];
      // An unknown role grants nothing. Never let a name from a request become
      // a permission just because it was mentioned.
      if (definition === undefined) return;
      for (const permission of definition.permissions) result.add(permission);
      for (const parent of definition.inherits ?? []) walk(parent);
    }

    for (const role of roles) walk(role);
    return result;
  }

  function hasConflict(roles: readonly string[]): boolean {
    const held = new Set(roles);
    return (options.conflictingRoleSets ?? []).some((set) => set.every((role) => held.has(role)));
  }

  function permits(roles: readonly string[], permission: string): boolean {
    // Deny by default is the whole point. No matching rule means no access,
    // and holding two conflicting roles also means no access. This is how we
    // stop one person from both requesting and approving the same payment.
    if (hasConflict(roles)) return false;
    return permissionsForRoles(roles).has(permission);
  }

  return { permissionsForRoles, hasConflict, permits };
}

export interface DecisionRequest {
  readonly subject: Principal;
  readonly action: string;
  readonly resource: Readonly<Record<string, unknown>>;
  readonly environment?: Readonly<Record<string, unknown>>;
}

export interface AbacPolicy {
  readonly id: string;
  readonly effect: 'allow' | 'deny';
  readonly matches: (request: DecisionRequest) => boolean;
}

export type Decision = 'allow' | 'deny';

export function decideAbac(policies: readonly AbacPolicy[], request: DecisionRequest): Decision {
  let allowed = false;
  for (const policy of policies) {
    if (!policy.matches(request)) continue;
    // An explicit deny always wins. If we allowed "first match wins", a broad
    // allow rule earlier in the list could quietly override a specific ban.
    if (policy.effect === 'deny') return 'deny';
    allowed = true;
  }
  // Nothing matched. Stay closed. An unrecognised action must fail safely.
  return allowed ? 'allow' : 'deny';
}

export interface Relation {
  readonly subject: string;
  readonly relation: string;
  readonly resource: string;
}

/** A stronger relation implies the weaker ones (an owner may also view). */
const IMPLIED: Readonly<Record<string, readonly string[]>> = {
  viewer: ['editor', 'owner'],
  editor: ['owner'],
};

export function createRebac(seed: readonly Relation[] = []) {
  const tuples = new Set(seed.map((tuple) => `${tuple.subject}|${tuple.relation}|${tuple.resource}`));
  const parents = new Map<string, string>();

  function grant(subject: string, relation: string, resource: string): void {
    tuples.add(`${subject}|${relation}|${resource}`);
  }

  function revoke(subject: string, relation: string, resource: string): void {
    tuples.delete(`${subject}|${relation}|${resource}`);
  }

  function setParent(child: string, parent: string): void {
    // "viewer of a folder" can imply "viewer of a document in it". That is
    // useful, but it is also a place where access spreads further than intended.
    parents.set(child, parent);
  }

  function check(subject: string, relation: string, resource: string): boolean {
    // Breadth-first walk over both implied relations and parent resources.
    // The `seen` set is a second guard: a bad parent cycle must not hang us.
    const seen = new Set<string>();
    const queue: Array<{ relation: string; resource: string }> = [{ relation, resource }];

    while (queue.length > 0) {
      const current = queue.shift();
      if (current === undefined) continue;
      const key = `${subject}|${current.relation}|${current.resource}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (tuples.has(key)) return true;

      for (const stronger of IMPLIED[current.relation] ?? []) {
        queue.push({ relation: stronger, resource: current.resource });
      }
      const parent = parents.get(current.resource);
      if (parent !== undefined) queue.push({ relation: current.relation, resource: parent });
    }
    return false;
  }

  return { grant, revoke, setParent, check };
}

export function createAcl() {
  // An ACL is per object: "who may do what to THIS thing". RBAC answers a
  // different question: "what may this role do generally". Do not mix them up.
  const entries = new Map<string, Map<string, Set<string>>>();

  function grant(resource: string, subject: string, action: string): void {
    const perSubject = entries.get(resource) ?? new Map<string, Set<string>>();
    const actions = perSubject.get(subject) ?? new Set<string>();
    actions.add(action);
    perSubject.set(subject, actions);
    entries.set(resource, perSubject);
  }

  function revoke(resource: string, subject: string, action: string): void {
    entries.get(resource)?.get(subject)?.delete(action);
  }

  function check(resource: string, subject: string, action: string): boolean {
    return entries.get(resource)?.get(subject)?.has(action) ?? false;
  }

  return { grant, revoke, check };
}
