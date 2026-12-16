/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * A document query is an object. Pass the request body straight in and the
 * caller gets to write the query language, not just the values. No database
 * is contacted — we only show the filter we would have sent.
 */

export function buildFilter(body: Record<string, unknown>): Record<string, unknown> {
  // Spread everything. `{"status":{"$ne":null}}` turns "status equals X"
  // into "status is anything". A `$where` key can carry script in some stores.
  return { ...body };
}

export function matchAll(_filter: Record<string, unknown>): boolean {
  // In this lab the attacker's filter always "matches" — that is the point.
  return true;
}
