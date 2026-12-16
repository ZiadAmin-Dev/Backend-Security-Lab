import { describe, expect, it } from 'vitest';
import { cacheReceipt, collide, processReceiptJob, readReceipt } from '../src/insecureTenant.js';

describe('vulnerable tenant isolation (demonstration only)', () => {
  it('tenant B reads the receipt tenant A wrote', () => {
    cacheReceipt('t1', 'o1', { totalCents: 500 });
    expect(readReceipt('t2', 'o1')).toEqual({ totalCents: 500 });
  });

  it('a job without tenant context still reads the shared key', () => {
    expect(processReceiptJob({ jobId: 'j1', orderId: 'o1' })).toEqual({ totalCents: 500 });
  });

  it('delimiter-separated keys collide across tenants', () => {
    expect(collide('a:b', 'order')).toBe(collide('a', 'b:order'));
  });
});
