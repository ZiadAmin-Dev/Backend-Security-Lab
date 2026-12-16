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

// Coarse rule: any authenticated user may try to read an order.
// Fine rule: not if the object belongs to somebody else. Both matter.
const pdp = createPdp([
  { id: 'allow-read', effect: 'allow', matches: (ctx) => ctx.action === 'order:read' },
  {
    id: 'owner-only',
    effect: 'deny',
    matches: (ctx) => ctx.action === 'order:read' && ctx.resource.ownerId !== undefined && ctx.resource.ownerId !== ctx.principal.id,
  },
]);

/**
 * The uncomfortable truth this suite demonstrates: the route guard passes for
 * a stolen order id. By itself it is not the fix. Read these tests as a story
 * about why the second guard has to exist.
 */
describe('policy decision and enforcement points', () => {
  it('a route guard alone cannot prove ownership', () => {
    // This succeeds by design. At the edge we do not know which order was asked for.
    expect(() => requireRoutePermission(pdp, alice, 'order:read')).not.toThrow();
    // Here we hold the record. Now "is this theirs?" can actually be answered.
    expect(() => requireObjectPermission(pdp, alice, 'order:read', { type: 'order', id: 'o2', ownerId: 'bob' })).toThrow(ForbiddenError);
    expect(() => requireObjectPermission(pdp, alice, 'order:read', { type: 'order', id: 'o1', ownerId: 'alice' })).not.toThrow();
  });

  it('denies by default and does not reveal the matched rule', () => {
    const context: DecisionContext = { principal: alice, action: 'unknown', resource: { type: 'route' } };
    // No rule matched. No access. And no policy detail leaks out.
    expect(pdp.decide(context)).toEqual({ effect: 'deny', ruleId: 'default-deny' });
    expect(() => authorizeBoth(pdp, context)).toThrow('Forbidden');
  });

  it('enforces both checks before running service work', () => {
    const forbidden: DecisionContext = {
      principal: alice,
      action: 'order:read',
      resource: { type: 'order', id: 'o2', ownerId: 'bob' },
    };
    // The work never even starts. No "secret order" comes back.
    expect(() => guard(pdp, forbidden, () => 'secret order')).toThrow('Forbidden');
    const allowed: DecisionContext = {
      principal: alice,
      action: 'order:read',
      resource: { type: 'order', id: 'o1', ownerId: 'alice' },
    };
    expect(guard(pdp, allowed, () => 'own order')).toBe('own order');
  });
});
