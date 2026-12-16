import { describe, expect, it } from 'vitest';
import { createPool, jobTenant } from '../src/tenantContext.js';

/** A pooled connection is borrowed twice in these tests. Watch the memory. */
describe('pooled tenant context', () => {
  it('clears the tenant on release', () => {
    const pool = createPool();
    const first = pool.acquire();
    first.setTenant('t1');
    expect(first.currentTenant()).toBe('t1');
    pool.release(first);

    const second = pool.acquire();
    expect(second.currentTenant()).toBeNull(); // no stale context
  });

  it('never returns all rows when context is missing', () => {
    const pool = createPool();
    const rows = [{ tenant: 't1' }, { tenant: 't2' }];
    expect(pool.rowsForTenant(rows, null)).toHaveLength(0);
    expect(pool.rowsForTenant(rows, 't2')).toHaveLength(1);
  });

  it('models SET LOCAL and refuses a worker without context', () => {
    expect(poolStatement()).toContain('SET LOCAL');
    expect(() => jobTenant({})).toThrow('Missing tenant context');
    expect(jobTenant({ tenantId: 't1' })).toBe('t1');
  });
});

function poolStatement(): string {
  const pool = createPool();
  return pool.acquire().setLocalStatement();
}
