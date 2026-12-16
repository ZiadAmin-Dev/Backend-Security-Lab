import { describe, expect, it } from 'vitest';
import { actionForRequest, authorize, authorizeRequest, ForbiddenError } from '../src/functionAuthz.js';

const customer = { id: 'alice', tenantId: 't1', roles: ['customer'] };
const tenantAdmin = { id: 'admin', tenantId: 't1', roles: ['tenant-admin'] };
const globalAdmin = { id: 'root', tenantId: 't1', roles: ['global-admin'] };

/**
 * These are the "nice try" tests. Each one is a request a customer might
 * actually send: read an order, export everything, swap a verb, guess a path.
 * Every privileged attempt ends the same way — Forbidden.
 */
describe('function-level authorization', () => {
  it('lets a customer read an order but not export it', () => {
    expect(() => authorize(customer, 'order:read')).not.toThrow();
    // Reading orders is the job. Exporting all of them is not.
    expect(() => authorize(customer, 'order:export')).toThrow(ForbiddenError);
    expect(() => authorize(customer, 'admin:users:list')).toThrow(ForbiddenError);
  });

  it('does not confuse a URL with an authorization decision', () => {
    expect(actionForRequest('GET', '/api/orders/export')).toBe('order:export');
    // Same path, different verb: we refuse to name it, so it cannot run.
    expect(actionForRequest('DELETE', '/api/orders/export')).toBeNull();
    expect(() => authorizeRequest(customer, 'DELETE', '/api/orders/export')).toThrow('Forbidden');

    // Guess an admin URL? Still no named action. Nice try.
    expect(actionForRequest('GET', '/api/admin/export_all')).toBeNull();
    expect(() => authorizeRequest(globalAdmin, 'GET', '/api/admin/export_all')).toThrow('Forbidden');
  });

  it('allows separately granted admin actions only to the right roles', () => {
    expect(() => authorizeRequest(globalAdmin, 'GET', '/api/admin/users')).not.toThrow();
    // A tenant admin is not a global admin. Close, but not close enough.
    expect(() => authorizeRequest(tenantAdmin, 'GET', '/api/admin/users')).toThrow('Forbidden');
    expect(() => authorizeRequest(tenantAdmin, 'POST', '/api/orders/o1/refund')).not.toThrow();
    expect(() => authorizeRequest(customer, 'POST', '/api/orders/o1/refund')).toThrow('Forbidden');
  });

  it('refuses approval when one person holds both conflicting roles', () => {
    const both = { id: 'u', tenantId: 't1', roles: ['requester', 'approver'] };
    // You cannot raise the payment and sign it off. The roles cancel.
    expect(() => authorize(both, 'order:approve')).toThrow('Forbidden');
    expect(() => authorize({ ...both, roles: ['approver'] }, 'order:approve')).not.toThrow();
  });

  it('fails identically for an unknown role and an unknown action', () => {
    const stranger = { id: 'u', tenantId: 't1', roles: ['not-a-role'] };
    // Same answer for both. No free hint about which action exists.
    expect(() => authorize(stranger, 'order:read')).toThrow('Forbidden');
    expect(() => authorize(customer, null)).toThrow('Forbidden');
  });
});
