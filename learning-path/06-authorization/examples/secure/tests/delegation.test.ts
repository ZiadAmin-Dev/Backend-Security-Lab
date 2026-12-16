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

describe('delegation and service authorization', () => {
  it('a privileged service does not lend its privilege to an unauthorized caller', () => {
    const reporting = createReportingService(orders, { id: 'lab-reporting', allowedActions: ['report:export'] });
    expect(reporting.exportOrders(alice, ['o1'], mayReadOwnTenant)).toEqual([{ id: 'o1', totalCents: 900 }]);
    expect(() => reporting.exportOrders(alice, ['o2'], mayReadOwnTenant)).toThrow('Forbidden');
    expect(reporting.auditLog()).toHaveLength(1);
  });

  it('a service still needs its own grant', () => {
    const reporting = createReportingService(orders, { id: 'lab-reporting', allowedActions: [] });
    expect(() => reporting.exportOrders(alice, ['o1'], mayReadOwnTenant)).toThrow('Forbidden');
  });

  it('ignores an identity header and uses the verified context', () => {
    expect(resolvePrincipal({ principal: alice }, { 'x-user-id': 'attacker' })).toBe(alice);
    expect(() => resolvePrincipal({}, { 'x-user-id': 'attacker' })).toThrow('Forbidden');
  });

  it('requires an explicit grant and records impersonation', () => {
    const root: Principal = { id: 'root', tenantId: 't1', roles: ['global-admin'] };
    const action = impersonate(root, alice, 'support ticket 1234');
    expect(action.principal).toEqual(alice);
    expect(action.audit).toMatchObject({ actorId: 'root', targetId: 'alice' });

    expect(() => impersonate(alice, root, 'support ticket 1234')).toThrow('Forbidden');
    expect(() => impersonate(root, alice, 'x')).toThrow('Reason is required');
  });
});
