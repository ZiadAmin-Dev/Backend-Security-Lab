/**
 * RLS is a database rule, not a note in an application README.
 *
 * It applies per row, but not to everybody: superusers and `BYPASSRLS` roles
 * always skip it, and a table owner skips it unless `FORCE ROW LEVEL SECURITY`
 * is set. Permissive policies combine with OR, restrictive ones with AND. If
 * no permissive policy matches, the answer is no rows.
 *
 * `row_security = off` does not silently disable the policy — it makes the
 * query error, which is exactly what you want during a backup.
 */

export type PolicyEffect = 'permissive' | 'restrictive';

export interface RlsPolicy {
  readonly name: string;
  readonly effect: PolicyEffect;
  readonly matches: (context: RlsContext) => boolean;
}

export interface RlsContext {
  readonly enabled: boolean;
  readonly forceRls: boolean;
  readonly isOwner: boolean;
  readonly superuser: boolean;
  readonly bypassrls: boolean;
  readonly rowSecurity: 'on' | 'off';
  readonly rowTenant: string;
  readonly sessionTenant: string;
  readonly policies: readonly RlsPolicy[];
}

export function rlsAllows(context: RlsContext): boolean {
  if (!context.enabled) return true; // standard SQL privileges decide
  if (context.rowSecurity === 'off') {
    // The backup would silently omit rows. Fail loudly instead.
    throw new Error('query would be filtered by row security');
  }
  if (context.superuser || context.bypassrls) return true;
  if (context.isOwner && !context.forceRls) return true;

  const permissive = context.policies.filter(
    (policy) => policy.effect === 'permissive' && policy.matches(context),
  );
  if (permissive.length === 0) return false; // default deny, no rows

  const blocked = context.policies.some(
    (policy) => policy.effect === 'restrictive' && !policy.matches(context),
  );
  return !blocked; // AND: one restrictive failure denies the row
}

export function tenantPolicy(): RlsPolicy {
  return {
    name: 'tenant_isolation',
    effect: 'permissive',
    matches: (context) => context.rowTenant === context.sessionTenant,
  };
}

export function localOnlyPolicy(clientAddressIsNull: boolean): RlsPolicy {
  // Restrictive: even an admin must satisfy it. This is the AND to the OR.
  return { name: 'local_only', effect: 'restrictive', matches: () => clientAddressIsNull };
}

export function policyReadsOtherRows(policy: RlsPolicy): boolean {
  // A policy that sub-selects from other tables can race with concurrent
  // updates and leak rows. Prefer expressions over the current row only.
  return /select/i.test(policy.name);
}

export function referentialChecksBypassRls(): boolean {
  // Unique keys and foreign keys intentionally ignore RLS to keep integrity.
  // They can become a covert channel, so design them with that in mind.
  return true;
}
