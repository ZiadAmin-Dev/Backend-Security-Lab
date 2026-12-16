/**
 * A redirect is a new destination. Treating it as "the same request, just
 * somewhere else" is how a validated URL becomes a request to the metadata
 * service. Every hop gets the full scheme/host/address treatment, and the hop
 * count is bounded so a redirect loop cannot burn time.
 */

import type { Resolution } from './addressPolicy.js';

export interface Hop {
  scheme: 'http' | 'https';
  host: string;
  port: number;
  address: string;
}

export interface RedirectResponse {
  status: number;
  location?: string;
  /** Each hop carries its own DNS answer, because each hop resolves again. */
  resolution?: Resolution;
}

/** Return null for any hop that fails validation — the caller stops walking. */
export type ValidateHop = (raw: string, hopIndex: number) => Hop | null;

export type ChainResult =
  | { ok: true; final: Hop; hops: number }
  | { ok: false; reason: string };

export function safeRedirectChain(
  initial: Hop,
  responses: readonly RedirectResponse[],
  validate: ValidateHop,
  maxHops = 3,
): ChainResult {
  let current = initial;
  for (let index = 0; index < responses.length; index += 1) {
    const response = responses[index]!;
    // A 200 (or any non-3xx) ends the chain. A 3xx with no Location is a stop,
    // not a licence to invent a next hop.
    if (response.status < 300 || response.status > 399 || response.location === undefined) {
      return { ok: true, final: current, hops: index };
    }
    if (index >= maxHops) return { ok: false, reason: 'Redirect budget exhausted' };

    const next = validate(response.location, index);
    if (next === null) return { ok: false, reason: 'Redirect target failed validation' };
    // Downgrading https to http drops TLS protection mid-chain.
    if (current.scheme === 'https' && next.scheme === 'http') {
      return { ok: false, reason: 'Scheme downgrade in redirect' };
    }
    current = next;
  }
  return { ok: true, final: current, hops: responses.length };
}
