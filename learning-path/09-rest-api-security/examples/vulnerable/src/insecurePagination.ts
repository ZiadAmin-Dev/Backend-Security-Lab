/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Page size and sort field come straight from the request. One call can ask
 * for a million rows and inject a column name into the query structure.
 */

export function buildQuery(params: Record<string, unknown>): string {
  const size = typeof params['pageSize'] === 'number' ? params['pageSize'] : 20;
  const column = typeof params['sort'] === 'string' ? params['sort'] : 'created_at';
  // No bound on size, no allowlist on column. The caller writes your SQL.
  return `SELECT * FROM orders ORDER BY ${column} LIMIT ${size}`;
}
