/**
 * A pooled connection is a reusable object. If it goes back to the pool still
 * remembering tenant A, the next request for tenant B borrows that memory.
 *
 * Set the tenant with `SET LOCAL` inside the transaction, and clear it on
 * release. The release is the part everyone forgets. A background job must
 * also carry its tenant id — "no context" is not permission to see all rows.
 */

export interface Connection {
  readonly setTenant: (tenant: string) => void;
  readonly currentTenant: () => string | null;
  readonly setLocalStatement: () => string;
}

export function createPool() {
  let tenant: string | null = null;

  function acquire(): Connection {
    return {
      setTenant(value: string): void {
        // SET LOCAL scopes the change to the transaction. A plain SET would
        // leak into the next borrower even if release were perfect.
        tenant = value;
      },
      currentTenant: () => tenant,
      setLocalStatement: () => 'SET LOCAL app.tenant = <validated-tenant>',
    };
  }

  function release(_connection: Connection): void {
    // Always reset, including on the error path. This is the control.
    tenant = null;
  }

  function rowsForTenant(rows: readonly { tenant: string }[], requested: string | null): readonly { tenant: string }[] {
    if (requested === null) return []; // no context means no rows, never all
    return rows.filter((row) => row.tenant === requested);
  }

  return { acquire, release, rowsForTenant };
}

export function jobTenant(job: { readonly tenantId?: string }): string {
  const tenantId = job.tenantId;
  if (tenantId === undefined || tenantId === '') throw new Error('Missing tenant context');
  return tenantId;
}
