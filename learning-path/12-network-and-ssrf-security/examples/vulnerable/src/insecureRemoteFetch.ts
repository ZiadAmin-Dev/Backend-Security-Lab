/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * External entities are resolved, every URL found in a document is followed
 * with any scheme, certificate verification can be turned off, and the
 * connection is resolved again instead of using the checked address.
 */

export interface ParserConfig {
  resolveExternalEntities: boolean;
  loadExternalDtd: boolean;
}

export function permissiveParserConfig(): ParserConfig {
  return { resolveExternalEntities: true, loadExternalDtd: true };
}

export function followAnyReference(url: string): string {
  return `fetch ${url}`; // file://, gopher:// and private addresses all pass
}

export function tlsCanBeDisabled(rejectUnauthorized: boolean): boolean {
  return true; // the caller's flag overrides certificate verification
}

export function reconnectByHost(host: string, checkedAddress: string): string {
  return `connect to ${host}`; // a fresh lookup can return a different address
}
