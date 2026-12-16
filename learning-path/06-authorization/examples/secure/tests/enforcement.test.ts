import { describe, expect, it } from 'vitest';
import {
  authorizeBoth,
  createPdp,
  ForbiddenError,
  guard,
  requireObjectPermission,
  requireRoutePermission,
  type DecisionContext,
} from '../src/enforcement.js';

const alice = { id: 'alice', tenantId: 't1', roles: ['customer'] };

// The coarse rule lets any authenticated user try reading an order. The fine
// rule is what makes it a BOLA-safe system.
const pdp = createPdp([
  { id: 'allow-read', effect: 'allow', matches: (ctx) => ctx.action === 'order:read' },
  {
    id: 'owner-only',
    effect: 'deny',
    matches: (ctx) => ctx.action === 'order:read' && ctx.resource.ownerId !== undefined && ctx.resource.ownerId !== ctx.principal.id,
  },
]);

describe('policy decision and enforcement points', () => {
  it('a route guard alone cannot prove ownership', () => {
    // This succeeds by design: at the edge we do not know which order was asked for.
    expect(() => requireRoutePermission(pdp, alice, 'order:read')).not.toThrow();
    // The domain guard, holding the actual record, is the one that stops it.
    expect(() => requireObjectPermission(pdp, alice, 'order:read', { type: 'order', id: 'o2', ownerId: 'bob' })).toThrow(ForbiddenError);
    expect(() => requireObjectPermission(pdp, alice, 'order:read', { type: 'order', id: 'o1', ownerId: 'alice' })).not.toThrow();
  });

  it('denies by default and does not reveal the matched rule', () => {
    const context: DecisionContext = { principal: alice, action: 'unknown', resource: { type: 'route' } };
    expect(pdp.decide(context)).toEqual({ effect: 'deny', ruleId: 'default-deny' });
    expect(() => authorizeBoth(pdp, context)).toThrow('Forbidden');
  });

  it('enforces both checks before running service work', () => {
    const forbidden: DecisionContext = {
      principal: alice,
      action: 'order:read',
      resource: { type: 'order', id: 'o2', ownerId: 'bob' },
    };
    expect(() => guard(pdp, forbidden, () => 'secret order')).toThrow('Forbidden');
    const allowed: DecisionContext = {
      principal: alice,
      action: 'order:read',
      resource: { type: 'order', id: 'o1', ownerId: 'alice' },
    };
    expect(guard(pdp, allowed, () => 'own order')).toBe('own order');
  });
});
