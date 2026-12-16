import { describe, expect, it } from 'vitest';
import { buildOrderLookup, buildOrderSearch, resolveSort } from '../src/sqlQuery.js';

/**
 * These tests check the one thing that matters: the attacker's text never
 * appears in SQL *syntax*. It may appear in `values`, where it is harmless.
 */
describe('SQL parameterization', () => {
  it('keeps a hostile search term out of the query text', () => {
    const query = buildOrderSearch('t1', "tom' OR '1'='1", { field: 'created', direction: 'ASC' });
    expect(query.text).not.toContain("OR '1'='1");
    expect(query.text).toContain('$1');
    expect(query.text).toContain('$2');
    // The string is still there — as data, in its own channel.
    expect(query.values).toContain("%tom' OR '1'='1%");
  });

  it('maps sort choices from fixed values and rejects the rest', () => {
    expect(resolveSort('amount', 'DESC')).toEqual({ field: 'amount', direction: 'DESC' });
    expect(() => resolveSort('created_at; DROP TABLE orders', 'ASC')).toThrow('Invalid sort field');
    expect(() => resolveSort('created', 'ASC; DROP')).toThrow('Invalid sort direction');
    // The column in the text came from our map, never from the request.
    const query = buildOrderSearch('t1', 'x', resolveSort('amount', 'DESC'));
    expect(query.text).toContain('ORDER BY amount_cents DESC');
  });

  it('binds ids even after they passed validation', () => {
    const query = buildOrderLookup('o-1');
    expect(query.text).toContain('$1');
    expect(query.values).toEqual(['o-1']);
    expect(() => buildOrderLookup("o1' OR '1'='1")).toThrow('Invalid order id');
  });
});
