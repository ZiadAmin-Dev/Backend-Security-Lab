import { describe, expect, it } from 'vitest';
import { createCachedAuthorizer, createPermissionSource, createRefundService, type Principal } from '../src/freshness.js';

const alice: Principal = { id: 'alice', tenantId: 't1', roles: ['tenant-admin'] };

describe('permission freshness and check/use races', () => {
  it('a cached allow goes stale on revocation until it is invalidated', () => {
    const source = createPermissionSource({ alice: ['order:refund'] });
    const authorizer = createCachedAuthorizer(source);

    expect(authorizer.can(alice, 'order:refund')).toBe(true);
    source.revokeAll('alice');
    // This is exactly why invalidation exists: the cache still says yes.
    expect(authorizer.can(alice, 'order:refund')).toBe(true);
    authorizer.invalidate('alice');
    expect(authorizer.can(alice, 'order:refund')).toBe(false);
  });

  it('denies a refund when the permission changes during the check/use gap', async () => {
    const source = createPermissionSource({ alice: ['order:refund'] });
    const service = createRefundService(source, [{ id: 'o1', status: 'paid' }]);

    // The hook fires in the gap after the first check. The re-check catches it.
    await expect(service.refund(alice, 'o1', () => source.revokeAll('alice'))).rejects.toThrow('Forbidden');
    expect(service.statusOf('o1')).toBe('paid');
  });

  it('completes a refund when the permission remains valid', async () => {
    const source = createPermissionSource({ alice: ['order:refund'] });
    const service = createRefundService(source, [{ id: 'o1', status: 'paid' }]);
    await expect(service.refund(alice, 'o1')).resolves.toBe('refunded');
    expect(service.statusOf('o1')).toBe('refunded');
  });

  it('refuses a principal that never had the permission', async () => {
    const source = createPermissionSource({ alice: ['order:refund'] });
    const service = createRefundService(source, [{ id: 'o1', status: 'paid' }]);
    const bob: Principal = { id: 'bob', tenantId: 't1', roles: ['customer'] };
    await expect(service.refund(bob, 'o1')).rejects.toThrow('Forbidden');
    expect(service.statusOf('o1')).toBe('paid');
  });
});
