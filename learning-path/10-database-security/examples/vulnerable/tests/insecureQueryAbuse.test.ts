import { describe, expect, it } from 'vitest';
import { migration, poolHasCapacity, query, statementTimeout, waitGraph } from '../src/insecureQueryAbuse.js';

/** No limit, no timeout, no pool cap, a deadlock and an unsafe migration. */
describe('vulnerable query abuse (demonstration only)', () => {
  it('returns every row with no LIMIT', () => {
    expect(query('orders')).toBe('SELECT * FROM orders');
    expect(statementTimeout(999_999)).toBe(true);
    expect(poolHasCapacity(1000, 10)).toBe(true);
  });

  it('contains a wait cycle and waves a DROP through', () => {
    expect(waitGraph()).toEqual({ a: 'b', b: 'a' });
    expect(migration('DROP TABLE orders')).toBe(true);
  });
});
