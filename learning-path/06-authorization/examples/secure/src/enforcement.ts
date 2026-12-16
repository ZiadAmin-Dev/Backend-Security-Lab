/**
 * Where the decision is made (PDP) and where it is enforced (PEP).
 *
 * PDP = Policy Decision Point: the component that says allow or deny.
 * PEP = Policy Enforcement Point: the code that actually stops the request.
 * Keeping them apart means one policy can be reused by an HTTP route, a
 * service method and a background worker — and none of them can quietly
 * invent its own answer.
 *
 * The important teaching point: a route guard is coarse. It cannot know who
 * owns a particular object. The domain guard, run with the object in hand, is
 * the one that stops BOLA. Use both.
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
      // Deny overrides. A specific "never" must beat a general "usually yes".
      if (rule.effect === 'deny') return { effect: 'deny', ruleId: rule.id };
      allowedBy = rule.id;
    }
    // No rule matched. Deny by default, with no rule id to leak policy detail.
    return allowedBy === '' ? { effect: 'deny', ruleId: 'default-deny' } : { effect: 'allow', ruleId: allowedBy };
  }
  return { decide };
}

export type Pdp = ReturnType<typeof createPdp>;

function enforce(pdp: Pdp, context: DecisionContext): void {
  // Every failure looks the same to the caller. We do not reveal which rule
  // fired, whether the object exists, or whether the action was even known.
  if (pdp.decide(context).effect !== 'allow') throw new ForbiddenError('Forbidden');
}

export function requireRoutePermission(pdp: Pdp, principal: Principal, action: string): void {
  // Coarse PEP: safe for "may this kind of user call this endpoint at all".
  // The resource is unknown here, so this check cannot establish ownership.
  enforce(pdp, { principal, action, resource: { type: 'route' } });
}

export function requireObjectPermission(
  pdp: Pdp,
  principal: Principal,
  action: string,
  resource: ResourceRef,
): void {
  // Fine PEP: called inside the service with the actual record. This is the
  // check that turns a BOLA into a refusal.
  enforce(pdp, { principal, action, resource });
}

export function authorizeBoth(pdp: Pdp, context: DecisionContext): void {
  // Real handlers use the pair: one gate at the edge, one at the data.
  requireRoutePermission(pdp, context.principal, context.action);
  requireObjectPermission(pdp, context.principal, context.action, context.resource);
}

export function guard<T>(pdp: Pdp, context: DecisionContext, work: () => T): T {
  // A small convenience PEP for service methods. The check happens before the
  // work, in the same call, so a caller cannot skip it by calling the method
  // through a different route.
  authorizeBoth(pdp, context);
  return work();
}
