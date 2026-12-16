/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Any method on any path, including a beta host that skipped controls and a
 * debug route nobody documented. Fake hosts, fake data, lab only.
 */

const routes = new Map<string, Record<string, unknown>>([
  ['/api/orders', { id: 'o1', internalNote: 'fraud review' }],
  ['/api/orders/debug', { id: 'o1', allUsers: true }],
]);

export function dispatch(method: string, path: string): Record<string, unknown> | null {
  // No method check, no version check, no deprecation check. The debug route
  // is reachable exactly like the documented one.
  return routes.get(path) ?? null;
}

export function registeredHosts(): string[] {
  // The beta host exists but appears nowhere in the inventory. Attackers find
  // it with DNS or search engines even if your docs never mention it.
  return ['api.example.test', 'beta.api.example.test'];
}
