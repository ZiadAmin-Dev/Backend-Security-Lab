/**
 * Your profile form has two fields. The attacker sends four.
 *
 * Two of them say `role: "admin"` and `isAdmin: true`, and — surprise — your
 * binder copies them straight in. Later a GET hands the whole stored record
 * back, including the tenant id and the internal flags. Same root cause both
 * times: you let the storage shape decide the API shape.
 *
 * So: one allowlist for what may be written, one for what may be read.
 */

export interface UserProfile {
  readonly id: string;
  readonly tenantId: string;
  readonly displayName: string;
  readonly email: string;
  readonly role: string;
  readonly isAdmin: boolean;
}

export interface Viewer {
  readonly id: string;
  readonly tenantId: string;
  readonly roles: readonly string[];
}

export interface ProfileView {
  readonly id: string;
  readonly displayName: string;
  readonly email: string;
  readonly role?: string;
}

const WRITABLE = new Set<string>(['displayName', 'email']);

export function pickWritable(input: Readonly<Record<string, unknown>>): {
  displayName?: string;
  email?: string;
} {
  const result: { displayName?: string; email?: string } = {};
  for (const [key, value] of Object.entries(input)) {
    // Allowlist, not blocklist. With a blocklist, the next sensitive field
    // somebody adds is bindable by default — and nobody tells you.
    if (!WRITABLE.has(key)) continue;
    if (typeof value !== 'string') continue;
    // Assign into known properties explicitly. Never spread the input.
    // `__proto__`? Ignored. `role`? Ignored. Sneaky, but no.
    if (key === 'displayName') result.displayName = value;
    if (key === 'email') result.email = value;
  }
  return result;
}

export function applyProfileUpdate(
  profile: UserProfile,
  input: Readonly<Record<string, unknown>>,
  caller: Viewer,
): UserProfile {
  // Object first, fields second. Blocking `isAdmin` does not give you permission
  // to edit somebody else's profile. Different question, different check.
  if (caller.id !== profile.id || caller.tenantId !== profile.tenantId) {
    throw new Error('Forbidden');
  }
  const changes = pickWritable(input);
  return { ...profile, ...changes };
}

function baseView(profile: UserProfile): ProfileView {
  // Cherry-pick again. Return the stored object and every future secret field
  // ships to the client automatically. No thank you.
  return { id: profile.id, displayName: profile.displayName, email: profile.email };
}

export function publicView(profile: UserProfile): ProfileView {
  return baseView(profile);
}

export function renderFor(viewer: Viewer, profile: UserProfile): ProfileView {
  if (profile.tenantId !== viewer.tenantId && !viewer.roles.includes('global-admin')) {
    throw new Error('Forbidden');
  }
  const base = baseView(profile);
  // Reading a field is a decision too. An admin sees the role. Nobody sees
  // isAdmin or tenantId through this door.
  const maySeeRole = viewer.roles.includes('tenant-admin') || viewer.roles.includes('global-admin');
  return maySeeRole ? { ...base, role: profile.role } : base;
}
