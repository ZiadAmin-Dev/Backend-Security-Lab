import { describe, expect, it } from 'vitest';
import { buildUserFilter } from '../src/nosqlQuery.js';

/**
 * A document filter is code if you let it be. Each test tries to smuggle an
 * operator into the query; none of them gets through.
 */
describe('NoSQL operator injection', () => {
  it('builds a filter from named fields only', () => {
    expect(buildUserFilter({ email: 'a@example.test' })).toEqual({ email: 'a@example.test' });
    expect(() => buildUserFilter({ role: 'admin' })).toThrow('Invalid filter field');
  });

  it('rejects top-level operator objects', () => {
    // `{"status":{"$ne":null}}` would mean "any status" in a real store.
    expect(() => buildUserFilter({ status: { $ne: null } })).toThrow('Query operators');
  });

  it('rejects operators buried inside nested objects', () => {
    expect(() => buildUserFilter({ status: { nested: { $gt: 1 } } })).toThrow('Query operators');
    // A dotted key can reach into subdocuments, so it is refused too.
    expect(() => buildUserFilter({ 'status.value': 'paid' })).toThrow('Query operators');
  });

  it('refuses wrong shapes and oversized values', () => {
    expect(() => buildUserFilter('not-an-object')).toThrow('Invalid filter');
    expect(() => buildUserFilter([])).toThrow('Invalid filter');
    expect(() => buildUserFilter({ email: 'a'.repeat(101) })).toThrow('Invalid filter value');
  });
});
