/**
 * Four ways to answer the same question.
 *
 * You have two logged-in users. One reads the other's document. Nobody wrote
 * anything evil — "admin" just meant something different in three files. An
 * authorization model is the agreement about where the answer lives. Pick one,
 * or every endpoint will quietly invent its own.
 *
 * These are small, in-memory versions. You are here to watch the decision
 * happen, not to paste these into production.
 */

/** The identity already came from a verified session or token (Stages 04–05). */
export interface Principal {
  readonly id: string;
  readonly tenantId: string;
  readonly roles: readonly string[];
  readonly attributes?: Readonly<Record<string, string | number | boolean>>;
}

export interface RoleDefinition {
  readonly permissions: readonly string[];
  /** Other roles whose permissions flow into this one. Power moves downhill. */
  readonly inherits?: readonly string[];
}

export interface RbacOptions {
  /** Pairs that must never be held together (separation of duties). */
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
      // Inheritance is handy, and a trap. Add one permission to a parent and
      // a lot of people can suddenly do something new. So we walk with a
      // visited set — a cycle must not spin forever — and an unknown role
      // grants nothing. A name is not a permission.
      if (visited.has(role)) return;
      visited.add(role);
      const definition = definitions[role];
      if (definition === undefined) return;
      for (const permission of definition.permissions) result.add(permission);
      for (const parent of definition.inherits ?? []) walk(parent);
    }

    for (const role of roles) walk(role);
    return result;
  }

  function hasConflict(roles: readonly string[]): boolean {
    const held = new Set(roles);
    // You might hold both roles. Should you? If one person can raise a payment
    // and approve it, the approval is theatre.
    return (options.conflictingRoleSets ?? []).some((set) => set.every((role) => held.has(role)));
  }

  function permits(roles: readonly string[], permission: string): boolean {
    // Nothing matched? Then no. That is the default, and that is the whole
    // point. We never fail open because somebody typo'd a role name.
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
    // Explicit deny wins. Picture a broad "everyone in sales may read" rule
    // earlier in the list. Without this, a specific ban quietly loses.
    if (policy.effect === 'deny') return 'deny';
    allowed = true;
  }
  // No policy matched. Stay closed. "Nobody said yes" is not "yes".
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
    // "Viewer of this folder" implies "viewer of the documents in it". Useful,
    // and exactly where access spreads further than anyone intended.
    parents.set(child, parent);
  }

  function check(subject: string, relation: string, resource: string): boolean {
    // Walk the graph: implied relations and parent resources. The `seen` set
    // is a second guard — a broken parent chain must not hang the request.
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
  // An ACL lives on the object. A grant on doc-1 says nothing about doc-2.
  // RBAC says what a role may do generally — do not mix the two up.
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
