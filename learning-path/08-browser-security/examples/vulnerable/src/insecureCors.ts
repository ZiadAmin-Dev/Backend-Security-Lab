/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Reflect whatever Origin arrives, allow credentials with it, and never tell
 * caches the response varied. Any site can then read authenticated data from
 * a victim's browser. No real browser is involved in the lab.
 */

export function corsHeaders(origin: string | undefined): Record<string, string> {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Credentials': 'true',
  };
  // The Origin is attacker-controlled text. Echoing it back means a malicious
  // site is now an "allowed" origin for credentialed reads.
  if (origin !== undefined) headers['Access-Control-Allow-Origin'] = origin;
  return headers;
}
