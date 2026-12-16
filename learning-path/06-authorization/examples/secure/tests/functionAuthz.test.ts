import { describe, expect, it } from 'vitest';
import { actionForRequest, authorize, authorizeRequest, ForbiddenError } from '../src/functionAuthz.js';

const customer = { id: 'alice', tenantId: 't1', roles: ['customer'] };
const tenantAdmin = { id: 'admin', tenantId: 't1', roles: ['tenant-admin'] };
const globalAdmin = { id: 'root', tenantId: 't1', roles: ['global-admin'] };

describe('function-level authorization', () => {
  it('lets a customer read an order but not export it', () => {
    expect(() => authorize(customer, 'order:read')).not.toThrow();
    expect(() => authorize(customer, 'order:export')).toThrow(ForbiddenError);
    expect(() => authorize(customer, 'admin:users:list')).toThrow(ForbiddenError);
  });

  it('does not confuse a URL with an authorization decision', () => {
    expect(actionForRequest('GET', '/api/orders/export')).toBe('order:export');
    // Same path, different verb: no mapped action, so no access.
    expect(actionForRequest('DELETE', '/api/orders/export')).toBeNull();
    expect(() => authorizeRequest(customer, 'DELETE', '/api/orders/export')).toThrow('Forbidden');

    // An unexpected path cannot reach admin code by being guessed.
    expect(actionForRequest('GET', '/api/admin/export_all')).toBeNull();
    expect(() => authorizeRequest(globalAdmin, 'GET', '/api/admin/export_all')).toThrow('Forbidden');
  });

  it('allows separately granted admin actions only to the right roles', () => {
    expect(() => authorizeRequest(globalAdmin, 'GET', '/api/admin/users')).not.toThrow();
    expect(() => authorizeRequest(tenantAdmin, 'GET', '/api/admin/users')).toThrow('Forbidden');
    expect(() => authorizeRequest(tenantAdmin, 'POST', '/api/orders/o1/refund')).not.toThrow();
    expect(() => authorizeRequest(customer, 'POST', '/api/orders/o1/refund')).toThrow('Forbidden');
  });

  it('refuses approval when one person holds both conflicting roles', () => {
    const both = { id: 'u', tenantId: 't1', roles: ['requester', 'approver'] };
    expect(() => authorize(both, 'order:approve')).toThrow('Forbidden');
    expect(() => authorize({ ...both, roles: ['approver'] }, 'order:approve')).not.toThrow();
  });

  it('fails identically for an unknown role and an unknown action', () => {
    const stranger = { id: 'u', tenantId: 't1', roles: ['not-a-role'] };
    expect(() => authorize(stranger, 'order:read')).toThrow('Forbidden');
    expect(() => authorize(customer, null)).toThrow('Forbidden');
  });
});
