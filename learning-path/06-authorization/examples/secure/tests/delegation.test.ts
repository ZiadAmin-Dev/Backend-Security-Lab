import { describe, expect, it } from 'vitest';
import {
  createReportingService,
  impersonate,
  resolvePrincipal,
  type CallerPolicy,
  type Order,
  type Principal,
} from '../src/delegation.js';

const orders: readonly Order[] = [
  { id: 'o1', tenantId: 't1', totalCents: 900 },
  { id: 'o2', tenantId: 't2', totalCents: 100 },
];
const alice: Principal = { id: 'alice', tenantId: 't1', roles: ['customer'] };
const mayReadOwnTenant: CallerPolicy = (caller, order) => caller.tenantId === order.tenantId;

/**
 * Alice is entitled to t1 only. The reporting service is entitled to
 * everything. Every test asks whether those two facts get mixed up.
 */
describe('delegation and service authorization', () => {
  it('a privileged service does not lend its privilege to an unauthorized caller', () => {
    const reporting = createReportingService(orders, { id: 'lab-reporting', allowedActions: ['report:export'] });
    // t1 is hers, so this one is fine.
    expect(reporting.exportOrders(alice, ['o1'], mayReadOwnTenant)).toEqual([{ id: 'o1', totalCents: 900 }]);
    // t2 is not. The service's badge does not rub off on Alice.
    expect(() => reporting.exportOrders(alice, ['o2'], mayReadOwnTenant)).toThrow('Forbidden');
    // And the successful export left a trail.
    expect(reporting.auditLog()).toHaveLength(1);
  });

  it('a service still needs its own grant', () => {
    const reporting = createReportingService(orders, { id: 'lab-reporting', allowedActions: [] });
    // Being a service is not itself a permission. No grant, no export.
    expect(() => reporting.exportOrders(alice, ['o1'], mayReadOwnTenant)).toThrow('Forbidden');
  });

  it('ignores an identity header and uses the verified context', () => {
    // The header says attacker. We do not care. We use the context.
    expect(resolvePrincipal({ principal: alice }, { 'x-user-id': 'attacker' })).toBe(alice);
    // No context, no identity. Not "anonymous who can do everything".
    expect(() => resolvePrincipal({}, { 'x-user-id': 'attacker' })).toThrow('Forbidden');
  });

  it('requires an explicit grant and records impersonation', () => {
    const root: Principal = { id: 'root', tenantId: 't1', roles: ['global-admin'] };
    const action = impersonate(root, alice, 'support ticket 1234');
    // Both names are in the record. An incident is explainable later.
    expect(action.principal).toEqual(alice);
    expect(action.audit).toMatchObject({ actorId: 'root', targetId: 'alice' });

    // A customer cannot impersonate an admin. And "x" is not a reason.
    expect(() => impersonate(alice, root, 'support ticket 1234')).toThrow('Forbidden');
    expect(() => impersonate(root, alice, 'x')).toThrow('Reason is required');
  });
});
