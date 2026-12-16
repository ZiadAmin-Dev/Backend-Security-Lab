/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * A policy exists, so the team considers isolation done. The app role owns the
 * table, `FORCE` was never set, and a backup sets row_security off silently.
 */

export function rowVisible(input: {
  rowTenant: string;
  sessionTenant: string;
  isOwner: boolean;
}): boolean {
  // The owner bypasses RLS by default. The app role owns the table.
  if (input.isOwner) return true;
  // One permissive policy with no tenant condition: every row matches.
  return true;
}

export function backupQuery(rowSecurity: string): string {
  // With row_security off, a policy-filtered SELECT silently omits rows.
  // The backup looks fine and is incomplete.
  return `SET row_security = ${rowSecurity}; COPY orders TO STDOUT`;
}

export function useRestrictivePolicy(): boolean {
  // Every policy is permissive, so they combine with OR and widen access.
  return false;
}
