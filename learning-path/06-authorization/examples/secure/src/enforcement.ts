/**
 * PDP decides. PEP stops.
 *
 * You want the decision in one place — so the rule cannot drift — and the
 * stop in every place: routes, services, workers. Otherwise someone adds a
 * new endpoint next sprint and forgets the check entirely.
 *
 * And listen closely: a route guard is coarse. It cannot know who owns an
 * object. The domain guard is the one that kills BOLA. You need both.
 */

import type { Principal } from './models.js';

export class ForbiddenError extends Error {
  override readonly name = 'ForbiddenError';
}

export interface ResourceRef {
  readonly type: string;
  readonly id?: string;
  readonly ownerId?: string;
  readonly tenantId?: string;
}

export interface DecisionContext {
  readonly principal: Principal;
  readonly action: string;
  readonly resource: ResourceRef;
}

export interface Rule {
  readonly id: string;
  readonly effect: 'allow' | 'deny';
  readonly matches: (context: DecisionContext) => boolean;
}

export interface Decision {
  readonly effect: 'allow' | 'deny';
  readonly ruleId: string;
}

export function createPdp(rules: readonly Rule[]) {
  function decide(context: DecisionContext): Decision {
    let allowedBy = '';
    for (const rule of rules) {
      if (!rule.matches(context)) continue;
      // Deny wins. A specific "never" beats a general "usually yes", no
      // matter what order the rules happen to sit in the file.
      if (rule.effect === 'deny') return { effect: 'deny', ruleId: rule.id };
      allowedBy = rule.id;
    }
    // No rule matched: deny. And on failure we do not hand back the rule id —
    // that would be a free map of our policy for whoever is probing us.
    return allowedBy === '' ? { effect: 'deny', ruleId: 'default-deny' } : { effect: 'allow', ruleId: allowedBy };
  }
  return { decide };
}

export type Pdp = ReturnType<typeof createPdp>;

function enforce(pdp: Pdp, context: DecisionContext): void {
  // Every failure looks identical from outside. No rule name, no clue whether
  // the object exists, no hint that the action was even known. Just "no".
  if (pdp.decide(context).effect !== 'allow') throw new ForbiddenError('Forbidden');
}

export function requireRoutePermission(pdp: Pdp, principal: Principal, action: string): void {
  // Edge check. At this point we do not know which order they asked for, so
  // this is honest about being coarse. It is not the BOLA fix. Stop pretending.
  enforce(pdp, { principal, action, resource: { type: 'route' } });
}

export function requireObjectPermission(
  pdp: Pdp,
  principal: Principal,
  action: string,
  resource: ResourceRef,
): void {
  // Now you are holding the actual record. Now you can ask "is this theirs?".
  // This is the check that turns a changed id into a refusal.
  enforce(pdp, { principal, action, resource });
}

export function authorizeBoth(pdp: Pdp, context: DecisionContext): void {
  // Real handlers use the pair: one gate at the edge, one at the data.
  requireRoutePermission(pdp, context.principal, context.action);
  requireObjectPermission(pdp, context.principal, context.action, context.resource);
}

export function guard<T>(pdp: Pdp, context: DecisionContext, work: () => T): T {
  // A small convenience PEP for service methods. Checks happen in the same
  // call as the work, so nobody reaches the method through a side door.
  authorizeBoth(pdp, context);
  return work();
}
