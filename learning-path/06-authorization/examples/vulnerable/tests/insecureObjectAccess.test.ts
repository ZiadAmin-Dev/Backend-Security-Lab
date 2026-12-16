import { describe, expect, it } from 'vitest';
import { getOrder, listOrders } from '../src/insecureObjectAccess.js';

/**
 * These tests are the crime scene, not the fix. They are kept next to the
 * secure tests so the difference in observable behaviour is impossible to
 * hand-wave away. Read them as: "look what one changed character does".
 */
describe('vulnerable object access (demonstration only)', () => {
  it("an id alone is enough to read somebody else's order", () => {
    // Nobody asked who is calling. Bob's order just comes back.
    const stolen = getOrder('o2');
    expect(stolen?.ownerId).toBe('bob');
    expect(stolen?.amountCents).toBe(250);
  });

  it('the stored object leaks internal fields', () => {
    // We never asked for this. It came along for free with the record.
    expect(listOrders()[0]?.internalNote).toBe('fraud review');
  });
});
