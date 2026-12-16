/**
 * A webhook endpoint is a public POST handler until you prove who sent it.
 *
 * Signature verification covers the raw body, a timestamp gives the delivery a
 * short life, and an event-id record makes retries harmless. A publisher also
 * needs to validate callback URLs: accepting arbitrary URLs turns it into an
 * outbound request engine aimed at internal networks.
 *
 * Real integrations use their provider's maintained verification library.
 * This module models the decisions with one documented HMAC scheme.
 */

import { createHmac, timingSafeEqual } from 'node:crypto';

export interface Delivery {
  readonly method: string;
  readonly rawBody: string;
  readonly signature?: string;
  readonly timestamp?: number;
  readonly eventId: string;
}

export function sign(rawBody: string, timestamp: number, secret: string): string {
  // Sign the exact bytes the sender sent. Re-serializing JSON or changing
  // whitespace would break verification — which is the point.
  return createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex');
}

export function createWebhookReceiver(secret: string, toleranceSeconds = 300) {
  const processed = new Set<string>();

  function verify(delivery: Delivery, now: number): boolean {
    if (delivery.method !== 'POST') return false;
    if (delivery.signature === undefined) return false;
    if (delivery.timestamp === undefined) return false;
    // A captured delivery has a valid signature. Freshness is what stops replay.
    if (Math.abs(now - delivery.timestamp) > toleranceSeconds) return false;

    const expected = sign(delivery.rawBody, delivery.timestamp, secret);
    const submitted = Buffer.from(delivery.signature, 'hex');
    const computed = Buffer.from(expected, 'hex');
    // Constant time: a normal == leaks how many bytes matched.
    return submitted.length === computed.length && timingSafeEqual(submitted, computed);
  }

  function deliver(delivery: Delivery, now: number): number {
    // 401 for a bad signature, not 200. Say nothing about why.
    if (!verify(delivery, now)) return 401;
    // Publishers retry for days. A repeated event must not repeat its effects.
    if (processed.has(delivery.eventId)) return 200;
    processed.add(delivery.eventId);
    return 200;
  }

  function processedCount(): number {
    // Test/monitoring helper: one id must produce one processed event.
    return processed.size;
  }

  return { verify, deliver, processedCount };
}

const PRIVATE_HOSTS = ['localhost', 'metadata.google.internal'];

export function isSafeCallbackUrl(raw: string): boolean {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  // Scheme allowlist: plaintext callbacks can be modified in transit.
  if (url.protocol !== 'https:') return false;
  const host = url.hostname.toLowerCase();
  if (PRIVATE_HOSTS.includes(host)) return false;
  // Deny non-public ranges. This is a model; production must validate the
  // resolved IP at connect time and handle redirects and DNS rebinding.
  if (/^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host) || /^169\.254\./.test(host)) return false;
  if (host === '::1' || host.startsWith('[')) return false;
  return true;
}
