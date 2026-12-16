import { describe, expect, it } from 'vitest';
import { createSloppyRefund } from '../src/insecureFreshness.js';

describe('vulnerable permission freshness (demonstration only)', () => {
  it('a revoked permission still refunds because the decision was cached', async () => {
    const service = createSloppyRefund({ alice: ['order:refund'] });
    expect(service.can('alice', 'order:refund')).toBe(true);
    service.revokeAll('alice');
    await expect(service.refund('alice', 'o1')).resolves.toBe('refunded');
    expect(service.statusOf('o1')).toBe('refunded');
  });

  it('a revocation during the check/use gap is ignored', async () => {
    const service = createSloppyRefund({ alice: ['order:refund'] });
    await expect(service.refund('alice', 'o1', () => service.revokeAll('alice'))).resolves.toBe('refunded');
  });
});
