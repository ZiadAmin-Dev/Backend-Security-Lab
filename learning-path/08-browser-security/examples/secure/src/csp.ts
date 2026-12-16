/**
 * CSP: a second chance, not a first defense.
 *
 * A Content Security Policy tells the browser which scripts and resources may
 * load. A strict policy uses a fresh nonce per response, blocks object embeds
 * and `<base>` overrides, and says no to `unsafe-inline` and `unsafe-eval`.
 * Without a nonce, an injected `<script>` has no way to be trusted.
 *
 * CSP helps after an XSS mistake; it does not fix the rendering bug. Set it
 * alongside output encoding, and deploy with a report-only header first.
 */

export interface CspOptions {
  readonly nonce: string;
  readonly frameAncestors?: 'none' | 'self';
  readonly reportOnly?: boolean;
  readonly upgradeInsecure?: boolean;
}

export function buildStrictCsp(options: CspOptions): string {
  const directives = [
    // The nonce is generated per response by the server and added only to
    // script tags the server wrote. An injected tag cannot guess it.
    `script-src 'nonce-${options.nonce}'`,
    "object-src 'none'",
    "base-uri 'none'",
    `frame-ancestors '${options.frameAncestors ?? 'none'}'`,
  ];
  if (options.upgradeInsecure) directives.push('upgrade-insecure-requests');
  return directives.join('; ');
}

export function cspHeaderName(reportOnly: boolean): string {
  // Report-only lets you watch violations before you start blocking anything.
  // It generates reports but enforces nothing.
  return reportOnly ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy';
}

export function nonceIsFresh(seen: readonly string[], nonce: string): boolean {
  // Reusing a nonce across responses lets an attacker learn it and inject a
  // script that carries the same value. Never cache a response with a nonce.
  return !seen.includes(nonce) && /^[a-f0-9]{32}$/.test(nonce);
}

export function rejectsUnsafeDirective(policy: string): boolean {
  // These two keywords undo much of the point of a CSP.
  return !/unsafe-inline|unsafe-eval/.test(policy);
}

export function scriptWouldExecute(policy: string, scriptNonce: string | undefined): boolean {
  // Model: with a nonce-based policy, only a script carrying that nonce runs.
  const match = /'nonce-([a-f0-9]+)'/.exec(policy);
  if (match === null) return true; // no nonce policy modelled here
  return scriptNonce === match[1];
}

export function scriptTag(nonce: string, src: string): string {
  // The server inserts the nonce into its own tags. It must not insert nonces
  // into tags that came from user content.
  return `<script nonce="${nonce}" src="${src}"></script>`;
}
