import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  acceptOnce,
  callbackUrlAllowed,
  handleDelivery,
  isFresh,
  verifyHmac,
  type Delivery,
} from '../src/webhookReceiver.js';

/** A signature proves who sent bytes; freshness and ids prove they are new. */
const SECRET = 'lab-only-fake-signing-secret';
const body = '{"event":"invoice.paid","id":"evt_1"}';
const sign = (raw: string): string => `v1=${createHmac('sha256', SECRET).update(raw).digest('hex')}`;

function delivery(overrides: Partial<Delivery> = {}): Delivery {
  return {
    method: 'POST',
    contentType: 'application/json',
    rawBody: body,
    signatures: [sign(body)],
    timestamp: '1000',
    eventId: 'evt_1',
    ...overrides,
  };
}

describe('webhook receiver', () => {
  it('verifies with a constant-time comparison and ignores unknown schemes', () => {
    expect(verifyHmac(body, [sign(body)], SECRET)).toBe(true);
    expect(verifyHmac(body + ' ', [sign(body)], SECRET)).toBe(false);
    expect(verifyHmac(body, [], SECRET)).toBe(false);
    expect(verifyHmac(body, [`v2=${sign(body).slice(3)}`], SECRET)).toBe(false);
    expect(verifyHmac(body, ['garbage', sign(body)], SECRET)).toBe(true); // any active secret may match
  });

  it('rejects stale, future and malformed timestamps', () => {
    expect(isFresh('1000', 1_100)).toBe(true);
    expect(isFresh('1000', 2_000)).toBe(false);
    expect(isFresh('not-a-number', 1_000)).toBe(false);
  });

  it('processes an event id once inside the replay window', () => {
    const seen = new Map<string, number>();
    expect(acceptOnce('evt_1', seen, 1_000)).toBe(true);
    expect(acceptOnce('evt_1', seen, 1_010)).toBe(false);
    expect(acceptOnce('evt_1', seen, 1_700)).toBe(true);
  });

  it('maps bad deliveries to quiet, generic statuses', () => {
    const seen = new Map<string, number>();
    expect(handleDelivery(delivery(), SECRET, 1_000, seen)).toEqual({ status: 200, processed: true });
    expect(handleDelivery(delivery(), SECRET, 1_010, seen)).toEqual({ status: 200, processed: false });
    expect(handleDelivery(delivery({ signatures: [] }), SECRET, 1_000, new Map())).toEqual({ status: 401, processed: false });
    expect(handleDelivery(delivery({ method: 'GET' }), SECRET, 1_000, new Map()).status).toBe(405);
    expect(handleDelivery(delivery({ timestamp: '0' }), SECRET, 1_000, new Map()).status).toBe(400);
    expect(handleDelivery(delivery({ rawBody: 'x'.repeat(20_481) }), SECRET, 1_000, new Map()).status).toBe(413);
  });

  it('checks subscriber URLs on the publisher side too', () => {
    const publicDns = { addresses: ['93.184.216.34'], resolvedAt: 1_000 };
    expect(callbackUrlAllowed('https://subscriber.example/hook', publicDns, 2_000)).toBe(true);
    expect(callbackUrlAllowed('http://subscriber.example/hook', publicDns, 2_000)).toBe(false);
    expect(callbackUrlAllowed('https://169.254.169.254/', publicDns, 2_000)).toBe(false);
    expect(callbackUrlAllowed('https://subscriber.example/hook', {
      addresses: ['10.0.0.4'], resolvedAt: 1_000,
    }, 2_000)).toBe(false);
  });
});
