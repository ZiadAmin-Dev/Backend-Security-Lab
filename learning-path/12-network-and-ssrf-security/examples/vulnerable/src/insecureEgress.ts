/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * A hostname allowlist is treated as proof that the destination is safe, the
 * blocklist forgets IPv6 forms, and the caller may choose the proxy.
 */

export function allowByHostOnly(host: string, allowedHosts: readonly string[]): boolean {
  // The name is allowed; the address it resolves to is never examined.
  return allowedHosts.includes(host);
}

export function blocked(address: string): boolean {
  // Missing ::ffff: and NAT64 forms, so 169.254.169.254 stays reachable.
  return address === '169.254.169.254';
}

export function useCallerProxy(config: { proxy?: string }): string | undefined {
  return config.proxy; // a caller-supplied proxy is just another hop they own
}

export function trustAnyService(caller: string): boolean {
  return caller.length > 0; // any "service identity" is accepted
}
