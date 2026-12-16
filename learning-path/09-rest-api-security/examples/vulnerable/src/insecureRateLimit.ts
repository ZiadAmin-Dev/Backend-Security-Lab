/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * A limiter that resets only when the process restarts, charges the same price
 * for every operation and has no spending ceiling. Fake counters only.
 */

let count = 0;

export function allow(_key: string, _now: number, _cost = 1): boolean {
  // No per-key state, no refill, no time window. One client shares the same
  // counter as everyone else and can exhaust it for everybody.
  count += 1;
  return count <= 100;
}

export function withinBudget(units: number, _used: number, _cap: number): boolean {
  // The paid SMS/email integration has no cap. A script can run up a bill.
  return units > 0;
}
