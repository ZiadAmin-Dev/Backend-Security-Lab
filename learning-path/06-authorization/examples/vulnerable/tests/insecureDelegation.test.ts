import { describe, expect, it } from 'vitest';
import { exportOrders, impersonate, resolveCaller } from '../src/insecureDelegation.js';

describe('vulnerable delegation (demonstration only)', () => {
  it("the service exports another tenant's order for any caller", () => {
    expect(exportOrders(['o2'])).toEqual([{ id: 'o2', tenantId: 't2', totalCents: 100 }]);
  });

  it('a request header becomes the identity', () => {
    expect(resolveCaller({ 'x-user-id': 'admin' })).toBe('admin');
    expect(impersonate({ 'x-user-id': 'alice' })).toBe('alice');
  });
});
