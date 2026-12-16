/**
 * SQL: keep the sentence and the words in different channels.
 *
 * A parameter is a value. It can never become `ORDER BY`, a quote that ends
 * a string, or `OR 1=1`. It is just a word the database treats as data. That
 * is why `tom' or '1'='1` matches a literal username instead of rewriting the
 * query.
 *
 * The catch you must not miss: parameters cannot be table names, column names
 * or sort direction. Those are *structure*. Map the user's choice to a small
 * set of application-owned values, and reject everything else.
 */

export interface SqlQuery {
  readonly text: string;
  readonly values: readonly unknown[];
}

const SORT_COLUMNS = {
  created: 'created_at',
  amount: 'amount_cents',
} as const;

export type SortField = keyof typeof SORT_COLUMNS;
export type SortDirection = 'ASC' | 'DESC';

export interface SortChoice {
  readonly field: SortField;
  readonly direction: SortDirection;
}

export function resolveSort(field: unknown, direction: unknown): SortChoice {
  // Unknown choice? No query. Not "default to something", not "strip the bad
  // characters". Reject it at the boundary.
  if (field !== 'created' && field !== 'amount') throw new Error('Invalid sort field');
  if (direction !== 'ASC' && direction !== 'DESC') throw new Error('Invalid sort direction');
  return { field, direction };
}

export function buildOrderSearch(tenantId: string, term: string, sort: SortChoice): SqlQuery {
  // The interpolated pieces come from SORT_COLUMNS and the two literals above
  // — never from raw request text. The attacker cannot reach this string.
  // Everything untrusted goes into `values` instead.
  const column = SORT_COLUMNS[sort.field];
  const direction = sort.direction === 'DESC' ? 'DESC' : 'ASC';
  return {
    text: `SELECT id, total_cents FROM orders WHERE tenant_id = $1 AND description ILIKE $2 ORDER BY ${column} ${direction}`,
    values: [tenantId, `%${term}%`],
  };
}

export function buildOrderLookup(orderId: unknown): SqlQuery {
  if (typeof orderId !== 'string' || !/^[A-Za-z0-9_-]{1,40}$/.test(orderId)) {
    throw new Error('Invalid order id');
  }
  // Even an id that passed validation gets bound. Validation complements
  // parameterization; it never replaces it.
  return { text: 'SELECT * FROM orders WHERE id = $1', values: [orderId] };
}
