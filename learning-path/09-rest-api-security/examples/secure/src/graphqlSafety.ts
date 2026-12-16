/**
 * GraphQL gives callers a query language. That flexibility is also a resource
 * control problem: a query can be deep, ask for a million objects, or arrive
 * as a batch of a hundred operations in one HTTP request.
 *
 * We model the shape of a query instead of parsing GraphQL text. The decisions
 * are the same: limit depth, limit amounts, price complexity, cap batching and
 * turn off introspection in production. Authorization still runs in resolvers.
 */

export interface GraphQuery {
  readonly depth: number;
  readonly amounts: readonly number[];
  readonly operations: number;
  readonly batchSize: number;
  readonly introspection: boolean;
}

export interface GraphLimits {
  readonly maxDepth: number;
  readonly maxAmount: number;
  readonly maxOperations: number;
  readonly maxBatch: number;
  readonly maxComplexity: number;
  readonly production: boolean;
}

export function complexityCost(query: GraphQuery): number {
  // A rough price: depth multiplies the number of requested objects. Real
  // engines price each field; the point here is that cost is computed before
  // execution and compared with a ceiling.
  return query.depth * query.amounts.reduce((sum, amount) => sum + amount, 0);
}

export function validateGraphQuery(query: GraphQuery, limits: GraphLimits): string | null {
  if (query.depth > limits.maxDepth) return 'Query too deep';
  if (query.amounts.some((amount) => amount > limits.maxAmount)) return 'Amount too large';
  if (query.operations > limits.maxOperations) return 'Too many operations';
  // A batch looks like one request to a gateway. Count it here, in the API.
  if (query.batchSize > limits.maxBatch) return 'Batch too large';
  if (limits.production && query.introspection) return 'Introspection disabled';
  if (complexityCost(query) > limits.maxComplexity) return 'Query too complex';
  return null; // allowed
}

export const PRODUCTION_LIMITS: GraphLimits = {
  maxDepth: 5,
  maxAmount: 100,
  maxOperations: 3,
  maxBatch: 5,
  maxComplexity: 500,
  production: true,
};

export function fieldAllowed(role: string, field: string): boolean {
  // Field-level authorization belongs in resolvers, not in a query filter.
  if (field === 'internalNote') return role === 'admin';
  return ['id', 'status', 'amountCents'].includes(field);
}
