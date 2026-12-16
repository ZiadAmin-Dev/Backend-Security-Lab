/**
 * A socket connects to an address, not to a hostname string. That single fact
 * breaks most SSRF filters: `localhost`, `127.1`, `2130706433` and a domain
 * that resolves to 169.254.169.254 all end up at a place you never meant to
 * reach. Here we classify the *resolved* address, including IPv4-mapped IPv6
 * and NAT64 forms, and pin the exact address we checked.
 *
 * This is a model. No DNS lookup or socket is opened — the resolver answers
 * are supplied by the test, just as a real client gets them from getaddrinfo.
 */

import { isIP } from 'node:net';

export type AddressClass =
  | 'unspecified'
  | 'loopback'
  | 'private'
  | 'link-local'
  | 'unique-local'
  | 'multicast'
  | 'shared'
  | 'documentation'
  | 'reserved'
  | 'metadata'
  | 'global';

export interface AddressInfo {
  normalized: string;
  family: 4 | 6;
  classification: AddressClass;
  globallyReachable: boolean;
}

/** A resolver answer, with the time it was obtained so we can expire it. */
export interface Resolution {
  addresses: string[];
  resolvedAt: number;
}

/** One validated address the client must use — no second lookup allowed. */
export interface PinnedDestination {
  host: string;
  address: string;
  port: number;
}

interface V4Range {
  network: string;
  bits: number;
  classification: AddressClass;
}

const V4_RANGES: readonly V4Range[] = [
  { network: '0.0.0.0', bits: 8, classification: 'unspecified' },
  { network: '10.0.0.0', bits: 8, classification: 'private' },
  { network: '100.64.0.0', bits: 10, classification: 'shared' },
  { network: '127.0.0.0', bits: 8, classification: 'loopback' },
  { network: '169.254.0.0', bits: 16, classification: 'link-local' },
  { network: '172.16.0.0', bits: 12, classification: 'private' },
  { network: '192.168.0.0', bits: 16, classification: 'private' },
  { network: '198.18.0.0', bits: 15, classification: 'reserved' },
  { network: '224.0.0.0', bits: 4, classification: 'multicast' },
  { network: '240.0.0.0', bits: 4, classification: 'reserved' },
];

// Link-local already covers these, but naming them keeps the reason honest.
const METADATA_V4 = new Set(['169.254.169.254', '169.254.170.2', '169.254.170.23']);

function v4ToInt(ip: string): number {
  const parts = ip.split('.').map(Number);
  return (
    (((parts[0] ?? 0) << 24) >>> 0) +
    (((parts[1] ?? 0) << 16) >>> 0) +
    (((parts[2] ?? 0) << 8) >>> 0) +
    (parts[3] ?? 0)
  );
}

function inV4Range(ip: number, network: string, bits: number): boolean {
  const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
  return (ip & mask) === (v4ToInt(network) & mask);
}

function parseV6Side(side: string): number[] | null {
  if (side === '') return [];
  const groups: number[] = [];
  for (const part of side.split(':')) {
    // getaddrinfo-style answers can embed a dotted quad in an IPv6 literal.
    if (part.includes('.')) {
      if (isIP(part) !== 4) return null;
      const value = v4ToInt(part);
      groups.push((value >>> 16) & 0xffff, value & 0xffff);
      continue;
    }
    if (!/^[0-9a-f]{1,4}$/.test(part)) return null;
    groups.push(Number.parseInt(part, 16));
  }
  return groups;
}

function v6Groups(ip: string): number[] | null {
  const halves = ip.toLowerCase().split('::');
  if (halves.length > 2) return null;
  if (halves.length === 1) {
    const groups = parseV6Side(halves[0] ?? '');
    return groups !== null && groups.length === 8 ? groups : null;
  }
  const left = parseV6Side(halves[0] ?? '');
  const right = parseV6Side(halves[1] ?? '');
  if (left === null || right === null) return null;
  const missing = 8 - left.length - right.length;
  if (missing < 1) return null;
  return [...left, ...Array<number>(missing).fill(0), ...right];
}

function groupsToBigInt(groups: number[]): bigint {
  let value = 0n;
  for (const group of groups) value = (value << 16n) | BigInt(group);
  return value;
}

function inV6Range(value: bigint, prefix: number[], bits: number): boolean {
  const padded = [...prefix, ...Array<number>(8 - prefix.length).fill(0)];
  const shift = BigInt(128 - bits);
  return (value >> shift) === (groupsToBigInt(padded) >> shift);
}

function embeddedV4(groups: number[]): string | null {
  const high = groups[6] ?? 0;
  const low = groups[7] ?? 0;
  return `${high >>> 8}.${high & 0xff}.${low >>> 8}.${low & 0xff}`;
}

/** Unmap IPv4-mapped IPv6 and NAT64 so a string check cannot be slipped past. */
export function normalizeAddress(raw: string): string | null {
  const family = isIP(raw);
  if (family === 0) return null;
  if (family === 4) return raw;
  const groups = v6Groups(raw);
  if (groups === null) return null;
  if (groups.slice(0, 5).every((g) => g === 0) && groups[5] === 0xffff) {
    return embeddedV4(groups); // ::ffff:169.254.169.254 is the same host
  }
  if (groups[0] === 0x64 && groups[1] === 0xff9b && groups.slice(2, 6).every((g) => g === 0)) {
    return embeddedV4(groups); // 64:ff9b::a9fe:a9fe on a NAT64 network
  }
  return raw.toLowerCase();
}

export function classifyAddress(raw: string): AddressInfo | null {
  const normalized = normalizeAddress(raw);
  if (normalized === null) return null;
  const info = (classification: AddressClass, family: 4 | 6): AddressInfo => ({
    normalized,
    family,
    classification,
    globallyReachable: classification === 'global',
  });

  if (isIP(normalized) === 4) {
    if (METADATA_V4.has(normalized)) return info('metadata', 4);
    const value = v4ToInt(normalized);
    for (const range of V4_RANGES) {
      if (inV4Range(value, range.network, range.bits)) return info(range.classification, 4);
    }
    return info('global', 4);
  }

  const groups = v6Groups(normalized);
  if (groups === null) return null;
  const value = groupsToBigInt(groups);
  const awsMetadataV6 = groupsToBigInt([0xfd00, 0xec2, 0, 0, 0, 0, 0, 0x254]);
  if (value === 0n) return info('unspecified', 6);
  if (value === 1n) return info('loopback', 6);
  if (value === awsMetadataV6) return info('metadata', 6);
  if (inV6Range(value, [0xfc00], 7)) return info('unique-local', 6);
  if (inV6Range(value, [0xfe80], 10)) return info('link-local', 6);
  if (inV6Range(value, [0xff00], 8)) return info('multicast', 6);
  if (inV6Range(value, [0x2001, 0xdb8], 32)) return info('documentation', 6);
  return info('global', 6);
}

export function isPublicAddress(raw: string): boolean {
  return classifyAddress(raw)?.globallyReachable === true;
}

/**
 * Resolve once, classify every A and AAAA answer, and return the exact
 * address to connect to. A stale answer is refused: an attacker who controls
 * DNS can change it between check and connect (DNS rebinding).
 */
export function pinValidatedDestination(
  host: string,
  port: number,
  resolution: Resolution,
  now: number,
  maxAgeMs = 30_000,
): PinnedDestination {
  if (now - resolution.resolvedAt > maxAgeMs || resolution.resolvedAt > now) {
    throw new Error('DNS answer is outside the freshness window');
  }
  if (resolution.addresses.length === 0) throw new Error('No DNS answer to validate');
  const checked = resolution.addresses.map((address) => classifyAddress(address));
  // One bad answer is enough to refuse. Connecting to "the good one" is a
  // gamble when the resolver can give a different answer on the next call.
  if (checked.some((info) => info === null || !info.globallyReachable)) {
    throw new Error('Destination resolves to a non-public address');
  }
  return { host, address: checked[0]!.normalized, port };
}

/** The check only counts if the client connects to the address it checked. */
export function connectUsesPin(pinned: PinnedDestination, connectedAddress: string): boolean {
  return normalizeAddress(connectedAddress) === pinned.address;
}
