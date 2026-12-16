/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * No signature, no freshness check, no deduplication and no callback URL
 * validation. Fake events and fake hosts only.
 */

export interface Delivery {
  method: string;
  rawBody: string;
  eventId: string;
}

const processed: string[] = [];

export function receive(delivery: Delivery): number {
  // Any caller can post a forged event. Replaying the same event triggers its
  // side effects again, and GET works too.
  processed.push(delivery.eventId);
  return 200;
}

export function processedCount(): number {
  return processed.length;
}

export function safeCallbackUrl(raw: string): boolean {
  // A publisher that accepts any URL can be aimed at 127.0.0.1 or the cloud
  // metadata address. Dangerous in a real system; trivially true here.
  return raw.length > 0;
}
