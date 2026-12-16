import { describe, expect, it } from 'vitest';
import { getOrder, listOrders } from '../src/insecureObjectAccess.js';

/**
 * These tests are the proof of the flaw, not of a fix. They are kept beside
 * the secure tests so the difference in observable behaviour is explicit.
 */
describe('vulnerable object access (demonstration only)', () => {
  it("an id alone is enough to read somebody else's order", () => {
    const stolen = getOrder('o2');
    expect(stolen?.ownerId).toBe('bob');
    expect(stolen?.amountCents).toBe(250);
  });

  it('the stored object leaks internal fields', () => {
    expect(listOrders()[0]?.internalNote).toBe('fraud review');
  });
});
