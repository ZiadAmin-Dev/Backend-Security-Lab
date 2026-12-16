/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Any Host header is accepted, absolute-form targets are allowed, and the
 * client's X-Forwarded-For is trusted as the source address.
 */

export function hostFromHeader(header: string | undefined): string {
  return (header ?? '').split(':')[0] ?? ''; // no allowlist, no CR/LF check
}

export function acceptsAbsoluteForm(target: string): boolean {
  return target.startsWith('http://') || target.startsWith('https://') || target.startsWith('//');
}

export function trustFirstForwarded(remoteAddress: string, forwarded: readonly string[]): string {
  return forwarded[0] ?? remoteAddress; // the leftmost value is caller-controlled
}
