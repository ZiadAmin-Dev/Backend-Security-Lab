import { describe, expect, it } from 'vitest';
import { exportOrders, impersonate, resolveCaller } from '../src/insecureDelegation.js';

/**
 * The service has a big badge. These tests show what happens when it uses it
 * on behalf of whoever happens to be calling — and when a header gets to
 * decide who that caller is.
 */
describe('vulnerable delegation (demonstration only)', () => {
  it("the service exports another tenant's order for any caller", () => {
    // No caller argument exists. It just reads with its own power.
    expect(exportOrders(['o2'])).toEqual([{ id: 'o2', tenantId: 't2', totalCents: 100 }]);
  });

  it('a request header becomes the identity', () => {
    // Type one header. Become admin. That is the entire authentication story here.
    expect(resolveCaller({ 'x-user-id': 'admin' })).toBe('admin');
    expect(impersonate({ 'x-user-id': 'alice' })).toBe('alice');
  });
});
