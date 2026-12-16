/**
 * SSRF is not only "fetch the URL the user typed". Renderers, XML parsers and
 * converters fetch URLs found *inside* content, and those references deserve
 * the same scheme, address and TLS rules as an outbound request from code.
 */

import { classifyAddress, connectUsesPin, type PinnedDestination, type Resolution } from './addressPolicy.js';
import { parseDestination } from './urlBoundary.js';

export interface ParserConfig {
  resolveExternalEntities: boolean;
  loadExternalDtd: boolean;
}

export interface TlsConfig {
  rejectUnauthorized: boolean;
  servername?: string;
  host: string;
}

/** External references are https-only and must resolve to public addresses. */
export function externalRefAllowed(
  raw: string,
  resolution: Resolution,
  now: number,
  allowedHosts?: ReadonlySet<string>,
): boolean {
  try {
    const destination = parseDestination(raw);
    if (destination.scheme !== 'https') return false; // no file:, gopher:, dict:, data:
    const hostInfo = classifyAddress(destination.host);
    if (hostInfo !== null && !hostInfo.globallyReachable) return false;
    if (allowedHosts !== undefined && !allowedHosts.has(destination.host)) return false;
    if (now - resolution.resolvedAt > 30_000) return false;
    const checked = resolution.addresses.map(classifyAddress);
    return checked.length > 0 && checked.every((info) => info !== null && info.globallyReachable);
  } catch {
    return false;
  }
}

/** An XXE fix is two flags off, not a regex that deletes `<!ENTITY`. */
export function xmlParserConfigSafe(config: ParserConfig): boolean {
  return !config.resolveExternalEntities && !config.loadExternalDtd;
}

/** Pull the URLs a renderer or parser might follow out of a small document. */
export function urlsInContent(content: string): string[] {
  const urls: string[] = [];
  const pattern = /(?:src|href)\s*=\s*["']([^"']+)["']|url\(\s*["']?([^"')]+)["']?\s*\)/gi;
  for (const match of content.matchAll(pattern)) {
    const value = match[1] ?? match[2];
    if (value !== undefined) urls.push(value);
  }
  return urls;
}

export function allContentRefsAllowed(
  content: string,
  resolutions: ReadonlyMap<string, Resolution>,
  now: number,
  allowedHosts?: ReadonlySet<string>,
): boolean {
  const urls = urlsInContent(content);
  return urls.every((url) => {
    const resolution = resolutions.get(url);
    return resolution !== undefined && externalRefAllowed(url, resolution, now, allowedHosts);
  });
}

/** Verify the certificate for the hostname, never for the pinned IP. */
export function tlsConfigSafe(config: TlsConfig): boolean {
  return config.rejectUnauthorized && config.servername === config.host;
}

/** The address we validated must be the address we dial. */
export function connectionPinned(pinned: PinnedDestination, connectedAddress: string): boolean {
  return connectUsesPin(pinned, connectedAddress);
}
