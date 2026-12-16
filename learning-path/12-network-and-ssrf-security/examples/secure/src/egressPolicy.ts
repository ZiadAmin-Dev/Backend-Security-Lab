/**
 * Where may this service connect at all? That is an egress question, and it
 * belongs in policy rather than in a pile of ad-hoc string checks. We prefer
 * an allowlist: the set of trusted destinations is small and known. A
 * blocklist is a last resort because it is bypass-prone.
 *
 * Network controls (firewalls, egress proxies, segmentation) are defence in
 * depth. They do not excuse skipping these checks in the application.
 */

import { classifyAddress, type Resolution } from './addressPolicy.js';
import { parseDestination } from './urlBoundary.js';
import type { Hop } from './redirects.js';

export interface EgressPolicy {
  mode: 'allowlist' | 'blocklist';
  allowedHosts: ReadonlySet<string>;
  blockedHosts?: ReadonlySet<string>;
  /** The client must connect to the address we validated, not re-resolve. */
  enforceAtConnect: boolean;
}

export function egressDecision(host: string, address: string, policy: EgressPolicy): 'allow' | 'deny' {
  const info = classifyAddress(address);
  // This check runs in both modes. An allowlisted hostname that resolves to a
  // private address is still a private address.
  if (info === null || !info.globallyReachable) return 'deny';
  const normalizedHost = host.toLowerCase();
  if (policy.mode === 'allowlist') {
    return policy.allowedHosts.has(normalizedHost) ? 'allow' : 'deny';
  }
  return policy.blockedHosts?.has(normalizedHost) === true ? 'deny' : 'allow';
}

/** One helper that turns a URL plus its DNS answer into a validated hop. */
export function validatedHop(
  raw: string,
  resolution: Resolution,
  policy: EgressPolicy,
  now: number,
): Hop | null {
  try {
    const destination = parseDestination(raw);
    // A literal private IP in the URL is banned even if a mock resolution says
    // otherwise — never let the two sources of truth disagree in our favour.
    const hostInfo = classifyAddress(destination.host);
    if (hostInfo !== null && !hostInfo.globallyReachable) return null;
    if (now - resolution.resolvedAt > 30_000 || resolution.addresses.length === 0) return null;
    const checked = resolution.addresses.map(classifyAddress);
    if (checked.some((info) => info === null || !info.globallyReachable)) return null;
    const address = checked[0]!.normalized;
    if (egressDecision(destination.host, address, policy) !== 'allow') return null;
    return { ...destination, address };
  } catch {
    return null; // a malformed URL is simply not a destination
  }
}

/** Service-to-service calls get their own explicit grants. */
export function serviceCallAllowed(
  caller: string,
  target: string,
  grants: ReadonlyMap<string, ReadonlySet<string>>,
): boolean {
  return grants.get(caller)?.has(target) ?? false;
}

/** A proxy chosen by the caller is just another SSRF hop. */
export function proxyIsClientControlled(config: { proxy?: string; source: 'config' | 'request' }): boolean {
  return config.source === 'request' || (config.proxy !== undefined && !config.proxy.startsWith('https://'));
}
