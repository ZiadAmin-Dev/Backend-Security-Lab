/**
 * A database account is not a user. Each service gets its own, with only the
 * privileges its work needs. The app must not own the tables it writes to:
 * owners can change a schema and normally bypass RLS.
 *
 * Four accounts, four jobs: app reads and writes rows, migration changes
 * schema, admin manages roles, reporting reads a narrow view. Sharing one
 * credential makes every mistake everyone's problem.
 */

export type Privilege = 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'CREATE' | 'EXECUTE';

export interface Role {
  readonly name: string;
  readonly inherits: readonly string[];
  readonly superuser: boolean;
  readonly bypassrls: boolean;
  readonly ownsTables: boolean;
}

export interface PolicyGrant {
  readonly role: string;
  readonly object: string;
  readonly privileges: readonly Privilege[];
}

const ALLOWED_ACCOUNT_PRIVILEGES: Readonly<Record<string, readonly Privilege[]>> = {
  app: ['SELECT', 'INSERT', 'UPDATE', 'DELETE'],
  migration: ['CREATE'],
  admin: [],
  reporting: ['SELECT'],
};

export function effectivePrivileges(roleName: string, roles: readonly Role[], grants: readonly PolicyGrant[]): Set<string> {
  const byName = new Map(roles.map((role) => [role.name, role]));
  const seen = new Set<string>();
  const result = new Set<string>();

  function walk(name: string): void {
    // Role inheritance is a graph. A cycle must terminate, and an unknown role
    // contributes nothing. Superusers are not part of this model on purpose.
    if (seen.has(name)) return;
    seen.add(name);
    for (const grant of grants) {
      if (grant.role === name) {
        for (const privilege of grant.privileges) result.add(`${grant.object}:${privilege}`);
      }
    }
    for (const parent of byName.get(name)?.inherits ?? []) walk(parent);
  }

  walk(roleName);
  return result;
}

export function accountIsLeastPrivilege(role: Role, grants: readonly PolicyGrant[], accountType: string): boolean {
  if (role.superuser || role.bypassrls || role.ownsTables) return false;
  const allowed = ALLOWED_ACCOUNT_PRIVILEGES[accountType];
  if (allowed === undefined) return false;
  return grants
    .filter((grant) => grant.role === role.name)
    .every((grant) => grant.privileges.every((privilege) => allowed.includes(privilege)));
}

export function connectionAllowed(allowedHosts: readonly string[], sourceHost: string): boolean {
  // Restrict which hosts may connect. A password alone is not a firewall.
  return allowedHosts.includes(sourceHost);
}

export function usesBuiltinAdmin(roleName: string): boolean {
  return ['postgres', 'root', 'sa', 'sys'].includes(roleName.toLowerCase());
}
