/**
 * Field-level authorization (BOPLA): mass assignment and excessive exposure.
 *
 * Two separate mistakes live here. Writing: the client sends `role: "admin"`
 * and our binder happily copies it. Reading: we return the whole stored object,
 * so a hidden internal field becomes visible. Both are the same root cause —
 * we let the storage shape decide the API shape.
 *
 * We fix that with two allowlists: one for fields a caller may write, one for
 * fields a viewer may read. No spread of caller input into a stored object.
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
    // Allowlist, not blocklist. A field someone adds next month is refused by
    // default instead of becoming the next privilege escalation.
    if (!WRITABLE.has(key)) continue;
    if (typeof value !== 'string') continue;
    // Copy into known properties explicitly. We never spread `input`, so a
    // key named __proto__ or role cannot slip through as an own property.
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
  // Object-level check first. Field-level rules do not grant permission to
  // reach somebody else's object in the first place.
  if (caller.id !== profile.id || caller.tenantId !== profile.tenantId) {
    throw new Error('Forbidden');
  }
  const changes = pickWritable(input);
  return { ...profile, ...changes };
}

function baseView(profile: UserProfile): ProfileView {
  // Cherry-pick. If the store gains a `passwordHash` or `internalNote` field,
  // it will not appear here by accident.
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
  // Reading a field is an authorization decision too. An admin may see the
  // role, but nobody through this view sees the isAdmin flag or tenant id.
  const maySeeRole = viewer.roles.includes('tenant-admin') || viewer.roles.includes('global-admin');
  return maySeeRole ? { ...base, role: profile.role } : base;
}
