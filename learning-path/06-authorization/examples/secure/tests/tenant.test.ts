import { describe, expect, it } from 'vitest';
import {
  createReceiptDispatcher,
  createTenantCache,
  createTenantOrderStore,
  tenantKey,
  type TenantOrder,
} from '../src/tenant.js';

const orders: readonly TenantOrder[] = [
  { id: 'o1', tenantId: 't1', ownerId: 'alice', totalCents: 500 },
  { id: 'o2', tenantId: 't2', ownerId: 'carol', totalCents: 900 },
];

describe('tenant isolation', () => {
  it('keeps cache entries inside the tenant that wrote them', () => {
    const cache = createTenantCache();
    cache.set({ tenantId: 't1' }, 'receipt', 'o1', { totalCents: 500 });

    expect(cache.get({ tenantId: 't1' }, 'receipt', 'o1')).toEqual({ totalCents: 500 });
    expect(cache.get({ tenantId: 't2' }, 'receipt', 'o1')).toBeUndefined();
    expect(cache.keys()[0]).toContain('t1');
  });

  it('uses structured keys so tenant ids cannot collide with key parts', () => {
    // A colon-separated key would make these two entries the same string.
    expect(tenantKey({ tenantId: 'a:b' }, 'order', '1')).not.toBe(
      tenantKey({ tenantId: 'a' }, 'b:order', '1'),
    );
    expect(JSON.parse(tenantKey({ tenantId: 'a:b' }, 'order', '1'))).toEqual(['a:b', 'order', '1']);
  });

  it('scopes the data query, not just the response', () => {
    const store = createTenantOrderStore(orders);
    expect(store.find({ tenantId: 't1' }, 'o1')?.totalCents).toBe(500);
    expect(store.find({ tenantId: 't2' }, 'o1')).toBeNull();
  });

  it('makes a background job carry tenant context or fail closed', () => {
    const cache = createTenantCache();
    const dispatcher = createReceiptDispatcher(createTenantOrderStore(orders), cache);

    expect(() => dispatcher.dispatch({ jobId: 'j1', orderId: 'o1' })).toThrow('Missing tenant context');
    expect(() => dispatcher.dispatch({ jobId: 'j1', orderId: 'o1', tenantId: 't2' })).toThrow('Forbidden');
    expect(dispatcher.dispatch({ jobId: 'j1', orderId: 'o1', tenantId: 't1' })).toBe('queued:t1:o1');
    expect(cache.get({ tenantId: 't1' }, 'receipt', 'o1')).toEqual({ totalCents: 500, status: 'queued' });
    expect(cache.get({ tenantId: 't2' }, 'receipt', 'o1')).toBeUndefined();
  });
});
