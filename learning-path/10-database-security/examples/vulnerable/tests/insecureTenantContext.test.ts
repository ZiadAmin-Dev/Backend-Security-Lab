import { describe, expect, it } from 'vitest';
import { release, rowsFor, setTenant } from '../src/insecureTenantContext.js';

/** Borrow, release, borrow again. The second borrower inherits the first. */
describe('vulnerable pooled context (demonstration only)', () => {
  it('the tenant survives release', () => {
    expect(setTenant('t1')).toBe('SET app.tenant = t1');
    release();
    // No context was set for the next request, but the old one is still there.
    expect(rowsFor([{ tenant: 't1' }, { tenant: 't2' }])).toHaveLength(1);
  });
});
