/**
 * A webhook endpoint is a public POST handler until you prove otherwise. A
 * signature says who sent the bytes; freshness and deduplication say whether
 * those bytes are new; method, content type and size say whether you should
 * look at them at all.
 *
 * The secret is a fake lab value. Nothing here contacts a provider.
 */

import { createHmac, timingSafeEqual } from 'node:crypto';
import { classifyAddress, type Resolution } from './addressPolicy.js';
import { parseDestination } from './urlBoundary.js';

export interface Delivery {
  method: string;
  contentType: string;
  rawBody: string;
  signatures: readonly string[];
  timestamp: string;
  eventId: string;
}

export interface DeliveryResult {
  status: 200 | 400 | 401 | 405 | 413;
  processed: boolean;
}

/** Compare in constant time; a plain `===` turns this endpoint into an oracle. */
export function verifyHmac(rawBody: string, signatures: readonly string[], secret: string): boolean {
  const expected = createHmac('sha256', secret).update(rawBody, 'utf8').digest();
  for (const header of signatures) {
    const separator = header.indexOf('=');
    if (separator < 0 || header.slice(0, separator) !== 'v1') continue; // ignore other schemes
    const value = header.slice(separator + 1);
    if (!/^[0-9a-fA-F]+$/.test(value) || value.length % 2 !== 0) continue;
    const actual = Buffer.from(value, 'hex');
    if (actual.length !== expected.length) continue;
    if (timingSafeEqual(actual, expected)) return true;
  }
  return false;
}

export function isFresh(timestamp: string, nowSeconds: number, toleranceSeconds = 300): boolean {
  const timestampNumber = Number(timestamp);
  if (!Number.isInteger(timestampNumber)) return false;
  return Math.abs(nowSeconds - timestampNumber) <= toleranceSeconds;
}

/** A captured delivery has a valid signature. The event id stops replay. */
export function acceptOnce(
  eventId: string,
  seen: Map<string, number>,
  nowSeconds: number,
  retentionSeconds = 600,
): boolean {
  const previous = seen.get(eventId);
  if (previous !== undefined && nowSeconds - previous < retentionSeconds) return false;
  seen.set(eventId, nowSeconds);
  return true;
}

export function handleDelivery(
  delivery: Delivery,
  secret: string,
  nowSeconds: number,
  seen: Map<string, number>,
  maxBytes = 20 * 1024,
): DeliveryResult {
  if (delivery.method !== 'POST') return { status: 405, processed: false };
  if (Buffer.byteLength(delivery.rawBody, 'utf8') > maxBytes) return { status: 413, processed: false };
  if (!delivery.contentType.startsWith('application/json')) return { status: 400, processed: false };
  if (!isFresh(delivery.timestamp, nowSeconds)) return { status: 400, processed: false };
  if (!verifyHmac(delivery.rawBody, delivery.signatures, secret)) return { status: 401, processed: false };
  // A duplicate that was already queued gets a quiet 200, never a second effect.
  return { status: 200, processed: acceptOnce(delivery.eventId, seen, nowSeconds) };
}

/** Publisher side: a subscriber URL must be https and publicly resolvable. */
export function callbackUrlAllowed(raw: string, resolution: Resolution, now: number): boolean {
  try {
    const destination = parseDestination(raw);
    if (destination.scheme !== 'https') return false;
    // A literal metadata IP in the URL is just as forbidden as one in DNS.
    const hostInfo = classifyAddress(destination.host);
    if (hostInfo !== null && !hostInfo.globallyReachable) return false;
    if (now - resolution.resolvedAt > 30_000) return false;
    const checked = resolution.addresses.map(classifyAddress);
    if (checked.length === 0 || checked.some((info) => info === null || !info.globallyReachable)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}
