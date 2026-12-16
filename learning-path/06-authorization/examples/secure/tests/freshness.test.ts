import { describe, expect, it } from 'vitest';
import { createCachedAuthorizer, createPermissionSource, createRefundService, type Principal } from '../src/freshness.js';

const alice: Principal = { id: 'alice', tenantId: 't1', roles: ['tenant-admin'] };

/**
 * Permission changes do not wait for your cache. These tests revoke access at
 * the worst possible moment and check that the code notices. If one of them
 * goes red, somebody keeps a permission they were explicitly stripped of.
 */
describe('permission freshness and check/use races', () => {
  it('a cached allow goes stale on revocation until it is invalidated', () => {
    const source = createPermissionSource({ alice: ['order:refund'] });
    const authorizer = createCachedAuthorizer(source);

    expect(authorizer.can(alice, 'order:refund')).toBe(true);
    source.revokeAll('alice');
    // Ugly truth: the cache still says yes. That is why invalidation exists.
    expect(authorizer.can(alice, 'order:refund')).toBe(true);
    authorizer.invalidate('alice');
    // Epoch bumped. Old answer cannot match any more.
    expect(authorizer.can(alice, 'order:refund')).toBe(false);
  });

  it('denies a refund when the permission changes during the check/use gap', async () => {
    const source = createPermissionSource({ alice: ['order:refund'] });
    const service = createRefundService(source, [{ id: 'o1', status: 'paid' }]);

    // The hook yanks access during the await. The re-check catches it.
    await expect(service.refund(alice, 'o1', () => source.revokeAll('alice'))).rejects.toThrow('Forbidden');
    // And the order stays paid. No half-finished state.
    expect(service.statusOf('o1')).toBe('paid');
  });

  it('completes a refund when the permission remains valid', async () => {
    const source = createPermissionSource({ alice: ['order:refund'] });
    const service = createRefundService(source, [{ id: 'o1', status: 'paid' }]);
    // The lock and re-check must not break the happy path.
    await expect(service.refund(alice, 'o1')).resolves.toBe('refunded');
    expect(service.statusOf('o1')).toBe('refunded');
  });

  it('refuses a principal that never had the permission', async () => {
    const source = createPermissionSource({ alice: ['order:refund'] });
    const service = createRefundService(source, [{ id: 'o1', status: 'paid' }]);
    const bob: Principal = { id: 'bob', tenantId: 't1', roles: ['customer'] };
    // Bob was never allowed. The lock does not make him allowed.
    await expect(service.refund(bob, 'o1')).rejects.toThrow('Forbidden');
    expect(service.statusOf('o1')).toBe('paid');
  });
});
