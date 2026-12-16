import { describe, expect, it } from 'vitest';
import { createOrderStore, type Order } from '../src/ownership.js';

const orders: readonly Order[] = [
  { id: 'o1', tenantId: 't1', ownerId: 'alice', status: 'paid', amountCents: 100, internalNote: 'fraud review' },
  { id: 'o2', tenantId: 't1', ownerId: 'bob', status: 'paid', amountCents: 250, internalNote: 'vip' },
  { id: 'o3', tenantId: 't2', ownerId: 'carol', status: 'pending', amountCents: 400, internalNote: 'internal' },
];

const alice = { id: 'alice', tenantId: 't1', roles: ['customer'] };

describe('object-level authorization', () => {
  it('returns only objects the caller owns', () => {
    const store = createOrderStore(orders);
    expect(store.findVisible(alice, 'o1')).toEqual({ id: 'o1', status: 'paid', amountCents: 100 });
    expect(store.findVisible(alice, 'o2')).toBeNull(); // horizontal escalation blocked
    expect(store.listVisible(alice)).toHaveLength(1);
  });

  it('does not reveal whether a forbidden or unknown id exists', () => {
    const store = createOrderStore(orders);
    expect(store.findVisible(alice, 'o2')).toBeNull();
    expect(store.findVisible(alice, 'not-an-id')).toBeNull();
  });

  it('does not leak stored fields through the view', () => {
    const store = createOrderStore(orders);
    const view = JSON.stringify(store.findVisible(alice, 'o1'));
    expect(view).not.toContain('internalNote');
    expect(view).not.toContain('tenantId');
    expect(view).not.toContain('ownerId');
  });

  it('keeps tenant admins inside their tenant and gives global admins a separate grant', () => {
    const store = createOrderStore(orders);
    const tenantAdmin = { id: 'admin', tenantId: 't1', roles: ['tenant-admin'] };
    expect(store.findVisible(tenantAdmin, 'o2')).not.toBeNull();
    expect(store.findVisible(tenantAdmin, 'o3')).toBeNull();

    const globalAdmin = { id: 'root', tenantId: 't1', roles: ['global-admin'] };
    expect(store.findVisible(globalAdmin, 'o3')).not.toBeNull();
  });

  it('scopes the internal raw lookup too, so a different handler cannot bypass the filter', () => {
    const store = createOrderStore(orders);
    expect(store.raw(alice, 'o2')).toBeNull();
    expect(store.raw(alice, 'o1')?.id).toBe('o1');
  });
});
