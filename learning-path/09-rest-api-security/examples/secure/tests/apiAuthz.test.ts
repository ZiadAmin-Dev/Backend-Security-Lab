import { describe, expect, it } from 'vitest';
import {
  errorBody,
  gatewayAllows,
  readableFields,
  serviceAllows,
  type ApiIdentity,
  type ApiObject,
} from '../src/apiAuthz.js';

const alice: ApiIdentity = { id: 'alice', tenantId: 't1', roles: ['customer'], authenticated: true };
// Roles are inherited: an admin can still read an order before refunding it.
const admin: ApiIdentity = { id: 'admin', tenantId: 't1', roles: ['customer', 'tenant-admin'], authenticated: true };
const order: ApiObject = { id: 'o1', ownerId: 'alice', tenantId: 't1' };
const otherTenant: ApiObject = { id: 'o2', ownerId: 'bob', tenantId: 't2' };

/**
 * The gateway and the service answer different questions. These tests keep
 * the two decisions separate — that is the whole point of the module.
 */
describe('API authorization', () => {
  it('a gateway pass is not object-level authorization', () => {
    expect(gatewayAllows(alice, 'GET /api/orders/:id')).toBe(true);
    // Same authenticated user, same route, somebody else's order.
    expect(serviceAllows(alice, 'GET /api/orders/:id', { ...order, ownerId: 'bob' })).toBe(404);
    expect(serviceAllows(alice, 'GET /api/orders/:id', order)).toBe(200);
  });

  it('uses 401 for missing identity, 403 for wrong role, 404 for unknown route', () => {
    expect(serviceAllows(undefined, 'GET /api/orders')).toBe(401);
    expect(serviceAllows(alice, 'GET /api/admin/users')).toBe(403);
    expect(serviceAllows(alice, 'GET /api/does-not-exist')).toBe(404);
  });

  it('keeps the tenant wall inside the service', () => {
    expect(serviceAllows(alice, 'GET /api/orders/:id', otherTenant)).toBe(404);
    expect(serviceAllows(admin, 'GET /api/orders/:id', otherTenant)).toBe(404);
  });

  it('selects fields by role and returns one message per status', () => {
    expect(readableFields(alice)).not.toContain('internalNote');
    expect(readableFields(admin)).toContain('internalNote');
    expect(errorBody(404)).toEqual({ error: 'Not Found' });
    expect(errorBody(403)).toEqual({ error: 'Forbidden' });
  });
});
