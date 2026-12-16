/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * A GraphQL-shaped query with no depth, amount, complexity or batch limit and
 * introspection left on in production. No engine runs — the decisions are what
 * matter.
 */

export interface LooseQuery {
  depth: number;
  amount: number;
  operations: number;
  batchSize: number;
}

export function accepts(query: LooseQuery, _production: boolean): boolean {
  // A hundred nested fields or a million objects are accepted like a tiny query.
  // A batch of 500 reads looks like one request to a gateway.
  return query.depth > 0 && query.amount > 0 && query.operations > 0 && query.batchSize > 0;
}

export function introspectionEnabled(production: boolean): boolean {
  // In production this hands over the full schema, including fields the team
  // did not mean to expose.
  return production;
}
