import { describe, expect, it } from 'vitest';
import { buildSearch, countRows } from '../src/insecureSqlQuery.js';

/** Watch a search term and a column name become SQL syntax. */
describe('vulnerable SQL construction (demonstration only)', () => {
  it('a quote in the term rewrites the WHERE clause', () => {
    const sql = buildSearch("tom' OR '1'='1", 'created_at');
    // Our string ended where the database saw `'`. The rest became code.
    expect(sql).toContain("OR '1'='1");
    expect(countRows(sql)).toBe(2);
  });

  it('a column name from the caller becomes structure', () => {
    const sql = buildSearch('invoice', 'created_at; DROP TABLE orders');
    // A parameter could not have helped here — this is not a value.
    expect(sql).toContain('DROP TABLE orders');
  });
});
