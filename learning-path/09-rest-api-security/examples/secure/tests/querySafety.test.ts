import { describe, expect, it } from 'vitest';
import { boundedOffset, parseQuery } from '../src/querySafety.js';

/** A single request can ask for a million rows or pick a SQL column. Stop both. */
describe('safe pagination, filtering and sorting', () => {
  it('accepts a bounded query', () => {
    const query = parseQuery({ page: 2, pageSize: 20, sort: 'created', direction: 'ASC' });
    expect(query.offset).toBe(20);
    expect(query.column).toBe('created_at');
    expect(query.cost).toBe(20);
  });

  it('refuses oversized pages and deep offsets', () => {
    expect(() => parseQuery({ pageSize: 99999999 })).toThrow('Invalid pageSize');
    expect(() => parseQuery({ page: 5000 })).toThrow('Invalid page');
    const query = parseQuery({ page: 2, pageSize: 20, sort: 'created', direction: 'ASC' });
    expect(() => boundedOffset(query, 10)).toThrow('Page out of range');
  });

  it('maps sort choices to fixed columns', () => {
    expect(() => parseQuery({ sort: 'created_at; DROP TABLE orders' })).toThrow('Invalid sort');
    expect(() => parseQuery({ sort: 'created', direction: 'ASC; DROP' })).toThrow('Invalid direction');
    expect(parseQuery({ sort: 'amount', direction: 'DESC' }).column).toBe('amount_cents');
  });

  it('prices the work and caps the cost', () => {
    // The expensive sort doubles the price: 100 rows cost 200, above the cap.
    expect(() => parseQuery({ pageSize: 100, sort: 'amount', direction: 'ASC' })).toThrow('too expensive');
  });
});
