import { describe, expect, it } from 'vitest';
import { createInventory, type EndpointRecord } from '../src/inventory.js';

const records: readonly EndpointRecord[] = [
  { method: 'GET', path: '/api/orders', version: 2, environment: 'production', exposure: 'public', deprecated: false, documented: true, authRequired: true, usesProductionData: true },
  { method: 'GET', path: '/api/orders/debug', version: 1, environment: 'production', exposure: 'internal', deprecated: false, documented: false, authRequired: false, usesProductionData: true },
  { method: 'GET', path: '/api/orders/v1', version: 1, environment: 'production', exposure: 'public', deprecated: true, documented: true, authRequired: true, usesProductionData: true },
  { method: 'GET', path: '/api/orders', version: 2, environment: 'staging', exposure: 'public', deprecated: false, documented: true, authRequired: false, usesProductionData: true },
];

/** An attacker does not read your docs. They enumerate hosts and paths. */
describe('API inventory', () => {
  const inventory = createInventory(records);

  it('refuses a route that is not in the inventory', () => {
    expect(() => inventory.assertRouteAllowed('DELETE', '/api/orders')).toThrow('404');
  });

  it('refuses a deprecated version', () => {
    expect(() => inventory.assertRouteAllowed('GET', '/api/orders/v1')).toThrow('404');
    expect(inventory.retire(1)).toHaveLength(1); // the old version needs a decision
  });

  it('surfaces deployed-but-undocumented endpoints', () => {
    expect(inventory.undocumented().map((record) => record.path)).toContain('/api/orders/debug');
  });

  it('flags exposed deprecated versions and weak non-production hosts', () => {
    expect(inventory.deprecatedExposed().map((record) => record.path)).toContain('/api/orders/v1');
    // The staging host with production data and no auth is the weak one.
    // The debug route runs in production, so it is caught by undocumented().
    expect(inventory.weakOutsideProduction()).toHaveLength(1);
  });
});
