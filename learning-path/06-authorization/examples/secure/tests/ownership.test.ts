import { describe, expect, it } from 'vitest';
import { createOrderStore, type Order } from '../src/ownership.js';

const orders: readonly Order[] = [
  { id: 'o1', tenantId: 't1', ownerId: 'alice', status: 'paid', amountCents: 100, internalNote: 'fraud review' },
  { id: 'o2', tenantId: 't1', ownerId: 'bob', status: 'paid', amountCents: 250, internalNote: 'vip' },
  { id: 'o3', tenantId: 't2', ownerId: 'carol', status: 'pending', amountCents: 400, internalNote: 'internal' },
];

const alice = { id: 'alice', tenantId: 't1', roles: ['customer'] };

/**
 * Alice is our probe. Every test asks the same question: what does she get
 * when she reaches for something that is not hers? The answer must be nothing,
 * and it must look exactly like "nothing exists here".
 */
describe('object-level authorization', () => {
  it('returns only objects the caller owns', () => {
    const store = createOrderStore(orders);
    expect(store.findVisible(alice, 'o1')).toEqual({ id: 'o1', status: 'paid', amountCents: 100 });
    // Bob's order is next door. Changing one character must not cross that.
    expect(store.findVisible(alice, 'o2')).toBeNull();
    expect(store.listVisible(alice)).toHaveLength(1);
  });

  it('does not reveal whether a forbidden or unknown id exists', () => {
    const store = createOrderStore(orders);
    // If these two answers ever differ, we have built an id enumeration tool.
    expect(store.findVisible(alice, 'o2')).toBeNull();
    expect(store.findVisible(alice, 'not-an-id')).toBeNull();
  });

  it('does not leak stored fields through the view', () => {
    const store = createOrderStore(orders);
    const view = JSON.stringify(store.findVisible(alice, 'o1'));
    // `internalNote` is in the store. It must never make it to the client.
    expect(view).not.toContain('internalNote');
    expect(view).not.toContain('tenantId');
    expect(view).not.toContain('ownerId');
  });

  it('keeps tenant admins inside their tenant and gives global admins a separate grant', () => {
    const store = createOrderStore(orders);
    const tenantAdmin = { id: 'admin', tenantId: 't1', roles: ['tenant-admin'] };
    // Sure, a tenant admin may read Bob's order — same tenant.
    expect(store.findVisible(tenantAdmin, 'o2')).not.toBeNull();
    // But not Carol's. Admin in one house is not admin in every house.
    expect(store.findVisible(tenantAdmin, 'o3')).toBeNull();

    const globalAdmin = { id: 'root', tenantId: 't1', roles: ['global-admin'] };
    expect(store.findVisible(globalAdmin, 'o3')).not.toBeNull();
  });

  it('scopes the internal raw lookup too, so a different handler cannot bypass the filter', () => {
    const store = createOrderStore(orders);
    // The back door is not a back door. Same wall, same answer.
    expect(store.raw(alice, 'o2')).toBeNull();
    expect(store.raw(alice, 'o1')?.id).toBe('o1');
  });
});
