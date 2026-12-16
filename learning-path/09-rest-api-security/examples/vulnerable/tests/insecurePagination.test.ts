import { describe, expect, it } from 'vitest';
import { buildQuery } from '../src/insecurePagination.js';

/** The request writes both the size and the sort structure. */
describe('vulnerable pagination (demonstration only)', () => {
  it('one request can ask for a million rows', () => {
    expect(buildQuery({ pageSize: 99999999 })).toContain('LIMIT 99999999');
  });

  it('the caller chooses the column name', () => {
    expect(buildQuery({ sort: 'created_at, (SELECT secret FROM users)' })).toContain('SELECT secret');
  });
});
