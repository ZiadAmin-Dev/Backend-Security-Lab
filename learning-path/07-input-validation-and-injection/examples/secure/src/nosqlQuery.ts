/**
 * NoSQL: the query is an object, so the attack is an object too.
 *
 * If you pass a request body straight into a document query, the caller gets
 * to add `{"role": {"$ne": null}}` and suddenly "match role user" means
 * "match everything". The `$` keys are operators — instructions, not data.
 *
 * We build the filter ourselves, field by field. No spreading the body. No
 * nested objects. No operator keys, at any depth.
 */

const ALLOWED_FIELDS = new Set(['email', 'status']);

function containsOperatorKeys(value: unknown, depth = 0): boolean {
  // Bound the walk. A deeply nested body is a resource problem as well as a
  // parsing problem.
  if (depth > 5) return true;
  if (Array.isArray(value)) return value.some((item) => containsOperatorKeys(item, depth + 1));
  if (value === null || typeof value !== 'object') return false;

  for (const [key, child] of Object.entries(value)) {
    // `$ne`, `$gt`, `$where` — and a dotted key can reach nested documents.
    if (key.startsWith('$') || key.includes('.')) return true;
    if (containsOperatorKeys(child, depth + 1)) return true;
  }
  return false;
}

export function buildUserFilter(input: unknown): Record<string, string> {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Invalid filter');
  }
  const raw = input as Record<string, unknown>;
  // Reject the whole thing if it tried to smuggle operators in. Do not just
  // drop them — a silent drop hides the attempt from your logs and tests.
  if (containsOperatorKeys(raw)) throw new Error('Query operators are not accepted');

  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    // Allowlist: an unexpected field is refused, not passed through.
    if (!ALLOWED_FIELDS.has(key)) throw new Error('Invalid filter field');
    if (typeof value !== 'string' || value.length > 100) throw new Error('Invalid filter value');
    result[key] = value;
  }
  return result;
}
