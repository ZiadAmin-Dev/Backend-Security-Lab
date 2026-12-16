import { describe, expect, it } from 'vitest';
import { denialFor, gatewayOnly, getOrder } from '../src/insecureApiAuthz.js';

/** The gateway check passes and the object check never happens. */
describe('vulnerable API authorization (demonstration only)', () => {
  it('a gateway pass is treated as full authorization', () => {
    expect(gatewayOnly(true)).toBe(true);
    expect(getOrder('o1', 'attacker')?.ownerId).toBe('alice');
  });

  it('different answers for existing and missing ids reveal existence', () => {
    expect(denialFor('o1')).toBe(403);
    expect(denialFor('missing')).toBe(404);
  });
});
