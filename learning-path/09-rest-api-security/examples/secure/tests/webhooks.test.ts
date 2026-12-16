import { describe, expect, it } from 'vitest';
import { createWebhookReceiver, isSafeCallbackUrl, sign, type Delivery } from '../src/webhooks.js';

const secret = 'lab-only-signing-secret';
const receiver = createWebhookReceiver(secret, 300);
const rawBody = '{"event":"order.paid","id":"evt-1"}';
const now = 1_000_000;
const delivery = (overrides: Partial<Delivery> = {}): Delivery => ({
  method: 'POST',
  rawBody,
  timestamp: now,
  signature: sign(rawBody, now, secret),
  eventId: 'evt-1',
  ...overrides,
});

/** A captured delivery has a valid signature. Freshness and dedupe close the gap. */
describe('webhook verification', () => {
  it('accepts a genuine signed delivery', () => {
    expect(receiver.verify(delivery(), now)).toBe(true);
    expect(receiver.deliver(delivery(), now)).toBe(200);
  });

  it('rejects forged, missing and stale deliveries with 401', () => {
    expect(receiver.verify(delivery({ signature: 'deadbeef' }), now)).toBe(false);
    expect(receiver.verify(delivery({ signature: undefined }), now)).toBe(false);
    expect(receiver.deliver(delivery({ timestamp: now - 1000 }), now)).toBe(401);
    expect(receiver.deliver(delivery({ method: 'GET' }), now)).toBe(401);
  });

  it('does not process a replayed event twice', () => {
    const fresh = createWebhookReceiver(secret);
    expect(fresh.deliver(delivery(), now)).toBe(200);
    // Same valid signature and id, later: still 200, but no second side effect.
    expect(fresh.deliver(delivery(), now + 10)).toBe(200);
    expect(fresh.processedCount()).toBe(1);
  });

  it('validates callback URLs on the publisher side', () => {
    expect(isSafeCallbackUrl('https://partner.example.test/hook')).toBe(true);
    expect(isSafeCallbackUrl('http://partner.example.test/hook')).toBe(false);
    expect(isSafeCallbackUrl('https://127.0.0.1/hook')).toBe(false);
    expect(isSafeCallbackUrl('https://169.254.169.254/latest/meta-data')).toBe(false);
  });
});
