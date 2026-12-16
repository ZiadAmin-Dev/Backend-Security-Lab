import { describe, expect, it } from 'vitest';
import { buildFilter, matchAll } from '../src/insecureNoSqlQuery.js';

/** The request body got to write the query. No database needed to see the bug. */
describe('vulnerable NoSQL filter (demonstration only)', () => {
  it('an operator object replaces the intended condition', () => {
    const filter = buildFilter({ status: { $ne: null } });
    // "status equals X" quietly became "status is anything".
    expect(filter).toEqual({ status: { $ne: null } });
    expect(matchAll(filter)).toBe(true);
  });

  it('the caller can add fields we never intended to expose', () => {
    expect(buildFilter({ email: 'a@example.test', role: 'admin' })).toHaveProperty('role', 'admin');
  });
});
