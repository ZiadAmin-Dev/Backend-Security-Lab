import { describe, expect, it } from 'vitest';
import { accepts, introspectionEnabled } from '../src/insecureGraphql.js';

/** Every one of these queries looks like one HTTP request to a gateway. */
describe('vulnerable GraphQL limits (demonstration only)', () => {
  it('accepts a deep, huge batched query', () => {
    expect(accepts({ depth: 500, amount: 99999999, operations: 1, batchSize: 500 }, true)).toBe(true);
  });

  it('leaves introspection on in production', () => {
    expect(introspectionEnabled(true)).toBe(true);
  });
});
