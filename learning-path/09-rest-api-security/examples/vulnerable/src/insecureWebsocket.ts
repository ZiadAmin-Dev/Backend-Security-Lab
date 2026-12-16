/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Plain ws, no Origin check, a token in the URL and unlimited message size.
 * No socket is opened — the decisions are modelled only.
 */

export interface LooseUpgrade {
  scheme: string;
  origin?: string;
  tokenInUrl: boolean;
}

export function allowUpgrade(context: LooseUpgrade): boolean {
  // A malicious page can open this connection with the victim's cookies.
  // The Origin is ignored, so cross-site hijacking succeeds.
  return true;
}

export function authorizeAction(roles: readonly string[], action: string): boolean {
  // Once connected, every action is allowed. A reader can delete.
  return roles.length > 0 && action.length > 0;
}

export function withinLimit(_bytes: number): boolean {
  // No maxPayload. A single large frame can exhaust memory.
  return true;
}
