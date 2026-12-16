import { describe, expect, it } from 'vitest';
import { dispatch, registeredHosts } from '../src/insecureInventory.js';

/** The docs never mentioned these routes. The attacker does not care. */
describe('vulnerable inventory (demonstration only)', () => {
  it('an undocumented debug endpoint is reachable', () => {
    expect(dispatch('GET', '/api/orders/debug')).toEqual({ id: 'o1', allUsers: true });
  });

  it('an unlisted beta host exists', () => {
    expect(registeredHosts()).toContain('beta.api.example.test');
  });
});
