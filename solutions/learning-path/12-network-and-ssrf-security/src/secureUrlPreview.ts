/**
 * A reference answer for the Stage 12 challenge: a URL preview service built
 * from the stage's secure modules. Nothing here opens a socket — DNS answers,
 * redirect responses and the address the client "dialled" are supplied by the
 * caller so the tests can model rebinding safely.
 */

import {
  classifyAddress,
  connectUsesPin,
  pinValidatedDestination,
  type Resolution,
} from '../../../../learning-path/12-network-and-ssrf-security/examples/secure/src/addressPolicy.js';
import {
  egressDecision,
  validatedHop,
  type EgressPolicy,
} from '../../../../learning-path/12-network-and-ssrf-security/examples/secure/src/egressPolicy.js';
import {
  safeRedirectChain,
  type Hop,
  type RedirectResponse,
} from '../../../../learning-path/12-network-and-ssrf-security/examples/secure/src/redirects.js';
import {
  allowedChunk,
  withinLimits,
  type Budget,
} from '../../../../learning-path/12-network-and-ssrf-security/examples/secure/src/requestBudget.js';
import { tlsConfigSafe } from '../../../../learning-path/12-network-and-ssrf-security/examples/secure/src/remoteFetch.js';
import { buildRequestUrl, parseDestination } from '../../../../learning-path/12-network-and-ssrf-security/examples/secure/src/urlBoundary.js';

export interface PreviewRequest {
  rawUrl: string;
  resolution: Resolution;
  redirectResponses: readonly RedirectResponse[];
  /** The address the client actually connects to — a rebinding model input. */
  connectedAddress: string;
  elapsedMs: number;
  responseBytes: number;
  nextChunkBytes: number;
  tls: { rejectUnauthorized: boolean; servername: string };
}

export interface PreviewPolicy {
  egress: EgressPolicy;
  budget: Budget;
  now: number;
  fixedPath: string;
}

export interface PreviewResult {
  status: 200 | 400 | 403 | 408 | 413;
  preview?: string;
  reason?: string;
}

function deny(reason: string): PreviewResult {
  // One generic reason per class of failure: no addresses, tokens or internal
  // hostnames leak into the caller's error message.
  return { status: 403, reason };
}

export function previewUrl(request: PreviewRequest, policy: PreviewPolicy): PreviewResult {
  const { budget, egress, now } = policy;
  if (!withinLimits({
    elapsedMs: request.elapsedMs,
    bytes: request.responseBytes,
    retries: 0,
    redirects: request.redirectResponses.filter((response) => response.status >= 300 && response.status < 400).length,
  }, budget)) {
    if (request.elapsedMs > budget.timeoutMs) return { status: 408, reason: 'Timeout budget exceeded' };
    if (request.responseBytes > budget.maxBytes) return { status: 413, reason: 'Response budget exceeded' };
    return { status: 400, reason: 'Redirect budget exhausted' };
  }

  let destination;
  try {
    destination = parseDestination(request.rawUrl); // one parser, no userinfo, no odd schemes
  } catch {
    return { status: 400, reason: 'Malformed destination' };
  }

  // A literal private/metadata IP is refused even before DNS is consulted.
  const literalHost = classifyAddress(destination.host);
  if (literalHost !== null && !literalHost.globallyReachable) return deny('Destination is not public');

  let pinned;
  try {
    pinned = pinValidatedDestination(destination.host, destination.port, request.resolution, now);
  } catch {
    return deny('Destination address is not allowed');
  }
  if (egressDecision(destination.host, pinned.address, egress) !== 'allow') {
    return deny('Destination is not allowed');
  }

  const initial: Hop = { ...destination, address: pinned.address };
  // Every hop gets its own DNS answer and the full egress decision again.
  const validateHop = (raw: string, index: number): Hop | null => {
    const resolution = request.redirectResponses[index]?.resolution;
    return resolution === undefined ? null : validatedHop(raw, resolution, egress, now);
  };
  const chain = safeRedirectChain(initial, request.redirectResponses, validateHop, budget.maxRedirects);
  if (!chain.ok) {
    return chain.reason === 'Redirect budget exhausted'
      ? { status: 400, reason: chain.reason }
      : deny(chain.reason);
  }
  const final = chain.final;

  // The pin only counts if the client dials that exact address.
  if (!connectUsesPin(final, request.connectedAddress)) return deny('Connection skipped address validation');
  if (!tlsConfigSafe({ ...request.tls, host: final.host })) return deny('TLS verification failed');
  if (allowedChunk(request.responseBytes, request.nextChunkBytes, budget.maxBytes) < 0) {
    return { status: 413, reason: 'Response exceeds size limit' };
  }

  const requestUrl = buildRequestUrl(final, policy.fixedPath);
  return { status: 200, preview: `Preview of ${requestUrl} via ${final.address}` };
}
