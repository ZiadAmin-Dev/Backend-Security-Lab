import { describe, expect, it } from 'vitest';
import { cacheReceipt, collide, processReceiptJob, readReceipt } from '../src/insecureTenant.js';

/**
 * Company A writes a receipt. Watch who else can read it, and what happens
 * when a worker shows up with no idea which company it is working for.
 */
describe('vulnerable tenant isolation (demonstration only)', () => {
  it('tenant B reads the receipt tenant A wrote', () => {
    cacheReceipt('t1', 'o1', { totalCents: 500 });
    // We passed 't2'. The function ignored it. There is only one shelf.
    expect(readReceipt('t2', 'o1')).toEqual({ totalCents: 500 });
  });

  it('a job without tenant context still reads the shared key', () => {
    // The job never said whose it was. The cache did not care.
    expect(processReceiptJob({ jobId: 'j1', orderId: 'o1' })).toEqual({ totalCents: 500 });
  });

  it('delimiter-separated keys collide across tenants', () => {
    // Two different meanings, one identical string. Watch the strings match.
    expect(collide('a:b', 'order')).toBe(collide('a', 'b:order'));
  });
});
