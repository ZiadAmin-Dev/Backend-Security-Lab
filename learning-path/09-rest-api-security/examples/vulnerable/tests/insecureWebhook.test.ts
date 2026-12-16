import { describe, expect, it } from 'vitest';
import { processedCount, receive, safeCallbackUrl } from '../src/insecureWebhook.js';

/** Anyone can post, replay, and point the publisher inward. */
describe('vulnerable webhook handling (demonstration only)', () => {
  it('accepts a forged event and processes a replay', () => {
    const delivery = { method: 'POST', rawBody: '{"id":"evt-1"}', eventId: 'evt-1' };
    expect(receive(delivery)).toBe(200);
    expect(receive(delivery)).toBe(200);
    expect(processedCount()).toBe(2); // the side effect happened twice
  });

  it('accepts a callback inside the network', () => {
    expect(safeCallbackUrl('http://127.0.0.1/admin')).toBe(true);
  });
});
