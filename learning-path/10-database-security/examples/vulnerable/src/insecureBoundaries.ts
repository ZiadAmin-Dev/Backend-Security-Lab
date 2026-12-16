/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * One shared database, one credential, no region check, event payloads without
 * tenant context and no rotation plan. Service names are fake.
 */

export function serviceMayRead(_service: string, _schema: string, _object: string): boolean {
  return true; // every service can read every schema
}

export function regionalBoundary(_dataRegion: string, _serviceRegion: string): boolean {
  return true; // region never enters the decision
}

export function outboxEvent(order: { id: string }): Record<string, unknown> {
  // No tenant or region in the envelope; the worker cannot enforce a boundary.
  return { id: order.id };
}

export function rotationReady(): boolean {
  return true; // no plan, but nobody checks
}
