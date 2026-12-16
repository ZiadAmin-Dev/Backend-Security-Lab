/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * The storage shape is used as the API shape. A client can write fields it
 * never should (mass assignment) and read fields that were meant to stay
 * internal (excessive data exposure).
 */

export interface Profile {
  readonly id: string;
  readonly tenantId: string;
  displayName: string;
  email: string;
  role: string;
  isAdmin: boolean;
}

export function applyUpdate(profile: Profile, changes: Record<string, unknown>): Profile {
  // Spreading caller input over the stored object lets `role` and `isAdmin`
  // through. A new sensitive field added later would also be bindable.
  return { ...profile, ...changes };
}

export function render(profile: Profile): Profile {
  // No projection: the whole record, including tenantId and isAdmin, leaves
  // the building.
  return profile;
}
