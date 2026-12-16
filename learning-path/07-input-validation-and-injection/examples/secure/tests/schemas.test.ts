import { describe, expect, it } from 'vitest';
import { tryParseSearchQuery } from '../src/schemas.js';

/**
 * Every test here sends a request a browser could really send — including
 * the ones the browser would never send on its own. The schema is the judge.
 */
describe('strict runtime schemas', () => {
  it('accepts a well-formed request and fills defaults', () => {
    const result = tryParseSearchQuery({ term: 'invoice' });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.page).toBe(1);
      expect(result.value.sort).toBe('created');
      expect(result.value.filters).toEqual([]);
    }
  });

  it('rejects missing, malformed and wrongly typed fields', () => {
    expect(tryParseSearchQuery({}).ok).toBe(false);
    expect(tryParseSearchQuery({ term: 42 }).ok).toBe(false);
    expect(tryParseSearchQuery({ term: 'a'.repeat(101) }).ok).toBe(false);
  });

  it('rejects fields the client invented', () => {
    // `role: admin` here is the mass-assignment move from Stage 06.
    expect(tryParseSearchQuery({ term: 'x', role: 'admin' }).ok).toBe(false);
    expect(tryParseSearchQuery({ term: 'x', filters: [{ field: 'role', value: 'admin' }] }).ok).toBe(false);
  });

  it('bounds nested arrays and rejects duplicate filters', () => {
    const mixed = [
      { field: 'status', value: 'paid' },
      { field: 'owner', value: 'alice' },
    ];
    expect(tryParseSearchQuery({ term: 'x', filters: mixed }).ok).toBe(true);
    // Six items break the array cap during parsing, before our semantic check
    // even runs. One generic refusal either way.
    const six = Array.from({ length: 6 }, (_, index) => ({
      field: index % 2 === 0 ? 'status' : 'owner',
      value: `v${index}`,
    }));
    expect(tryParseSearchQuery({ term: 'x', filters: six }).ok).toBe(false);
    // Two different values for the same field are still refused by the
    // semantic check: asking for that twice makes no sense.
    expect(tryParseSearchQuery({
      term: 'x',
      filters: [
        { field: 'status', value: 'paid' },
        { field: 'status', value: 'pending' },
      ],
    }).ok).toBe(false);
  });

  it('returns one generic error instead of a schema map', () => {
    const result = tryParseSearchQuery({ term: null, nope: true });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe('Invalid request');
  });
});
