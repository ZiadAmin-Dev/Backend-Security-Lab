/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * The connection goes back to the pool still remembering tenant A. The next
 * borrower inherits it. No real connections are opened here.
 */

let rememberedTenant: string | null = null;

export function setTenant(tenant: string): string {
  // A plain SET, not SET LOCAL: it survives the transaction boundary too.
  rememberedTenant = tenant;
  return `SET app.tenant = ${tenant}`;
}

export function release(): void {
  // Nothing to see here. The memory stays with the pooled connection.
}

export function rowsFor(rows: readonly { tenant: string }[]): readonly { tenant: string }[] {
  // If no tenant was set, return everything. Convenient and catastrophic.
  return rememberedTenant === null ? rows : rows.filter((row) => row.tenant === rememberedTenant);
}
