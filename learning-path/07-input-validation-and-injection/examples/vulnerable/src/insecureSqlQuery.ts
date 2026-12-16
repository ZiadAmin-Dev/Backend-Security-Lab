/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * The user's search term is glued into SQL text, and so is the sort column.
 * Two channels become one. A value that should be a word becomes syntax.
 * Fake table, fake rows, lab only.
 */

export function buildSearch(term: string, column: string): string {
  // `tom' OR '1'='1` closes the string and rewrites the WHERE clause. The
  // database cannot tell which characters were ours and which were theirs.
  const sql = `SELECT id, total FROM orders WHERE description LIKE '%${term}%'`;
  // And this is worse: `column` is structure, so even a parameter could not
  // have saved us. We never restricted it to a fixed set.
  return `${sql} ORDER BY ${column}`;
}

export function countRows(sql: string): number {
  // Pretend to execute. The point is the string we produced.
  return sql.length > 0 ? 2 : 0;
}
