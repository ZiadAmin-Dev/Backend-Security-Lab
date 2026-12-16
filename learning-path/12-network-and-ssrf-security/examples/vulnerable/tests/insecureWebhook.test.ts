import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { anyMethodIsFine, processEveryTime, signatureMatches } from '../src/insecureWebhook.js';

/** A captured delivery stays valid, and nothing else is checked. */
describe('vulnerable webhook receiver (demonstration only)', () => {
  const secret = 'lab-only-fake-signing-secret';
  const body = '{"event":"invoice.paid"}';
  const header = `v1=${createHmac('sha256', secret).update(body).digest('hex')}`;

  it('compares the signature as an ordinary string', () => {
    expect(signatureMatches(body, header, secret)).toBe(true);
    expect(signatureMatches(body + ' ', header, secret)).toBe(false);
  });

  it('processes the same event twice and accepts any method', () => {
    const seen: string[] = [];
    processEveryTime('evt_1', seen);
    processEveryTime('evt_1', seen); // a replay triggers the effect again
    expect(seen).toEqual(['evt_1', 'evt_1']);
    expect(anyMethodIsFine('DELETE')).toBe(true);
  });
});
