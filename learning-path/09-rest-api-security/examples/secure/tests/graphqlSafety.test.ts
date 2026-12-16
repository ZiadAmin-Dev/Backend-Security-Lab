import { describe, expect, it } from 'vitest';
import { complexityCost, fieldAllowed, PRODUCTION_LIMITS, validateGraphQuery } from '../src/graphqlSafety.js';

const small = { depth: 2, amounts: [10], operations: 1, batchSize: 1, introspection: false };

/** Every payload here is syntactically fine. The problem is how much it costs. */
describe('GraphQL resource limits', () => {
  it('accepts a small query and prices it', () => {
    expect(validateGraphQuery(small, PRODUCTION_LIMITS)).toBeNull();
    expect(complexityCost(small)).toBe(20);
  });

  it('refuses deep, huge and batched queries', () => {
    expect(validateGraphQuery({ ...small, depth: 50 }, PRODUCTION_LIMITS)).toBe('Query too deep');
    expect(validateGraphQuery({ ...small, amounts: [99999999] }, PRODUCTION_LIMITS)).toBe('Amount too large');
    expect(validateGraphQuery({ ...small, batchSize: 500 }, PRODUCTION_LIMITS)).toBe('Batch too large');
    // Each amount is allowed; three of them together exceed the cost ceiling.
    expect(validateGraphQuery({ ...small, amounts: [100, 100, 100] }, PRODUCTION_LIMITS)).toBe('Query too complex');
  });

  it('disables introspection in production', () => {
    expect(validateGraphQuery({ ...small, introspection: true }, PRODUCTION_LIMITS)).toBe('Introspection disabled');
  });

  it('keeps field authorization in resolvers', () => {
    expect(fieldAllowed('customer', 'internalNote')).toBe(false);
    expect(fieldAllowed('admin', 'internalNote')).toBe(true);
    expect(fieldAllowed('customer', 'status')).toBe(true);
  });
});
