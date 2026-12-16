/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Your form has two fields. The API accepts every field the attacker can
 * think of. Send `role: admin` and `isAdmin: true` along with the normal
 * update and watch them stick. Then a GET returns the whole record.
 *
 * Storage shape used as the API shape. Two bugs, one habit.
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
  // Spread the caller's body over the stored object and `role: admin` just...
  // sticks. Cute. A sensitive field added later is bindable too, automatically.
  return { ...profile, ...changes };
}

export function render(profile: Profile): Profile {
  // No projection. Congratulations: `tenantId` and `isAdmin` are now public
  // API fields, whether anyone meant them to be or not.
  return profile;
}
