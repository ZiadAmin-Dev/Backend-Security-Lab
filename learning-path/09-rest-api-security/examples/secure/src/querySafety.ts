/**
 * Query parameters are instructions if you let them be.
 *
 * `pageSize=99999999` makes one request do the work of a thousand. A sort
 * field taken from the request becomes SQL structure. Bound both: clamp page
 * sizes to a small maximum, map sort choices to fixed columns, and charge a
 * cost for the work before you do it. See Stage 07 for the parameterization
 * rule that keeps values out of SQL syntax.
 */

export interface QueryParams {
  readonly page?: unknown;
  readonly pageSize?: unknown;
  readonly sort?: unknown;
  readonly direction?: unknown;
}

export interface SafeQuery {
  readonly page: number;
  readonly pageSize: number;
  readonly offset: number;
  readonly column: 'created_at' | 'amount_cents';
  readonly direction: 'ASC' | 'DESC';
  readonly cost: number;
}

const COLUMNS = { created: 'created_at', amount: 'amount_cents' } as const;
const MAX_PAGE_SIZE = 100;
const MAX_PAGE = 1000;
// Below the largest page (100) times the expensive sort multiplier (2), so
// the cost ceiling can actually be reached and tested.
const MAX_COST = 150;

export function parseQuery(params: QueryParams): SafeQuery {
  const page = params.page === undefined ? 1 : params.page;
  const pageSize = params.pageSize === undefined ? 20 : params.pageSize;
  if (typeof page !== 'number' || !Number.isInteger(page) || page < 1 || page > MAX_PAGE) {
    throw new Error('Invalid page');
  }
  if (typeof pageSize !== 'number' || !Number.isInteger(pageSize) || pageSize < 1 || pageSize > MAX_PAGE_SIZE) {
    throw new Error('Invalid pageSize');
  }
  if (params.sort !== 'created' && params.sort !== 'amount') throw new Error('Invalid sort');
  if (params.direction !== 'ASC' && params.direction !== 'DESC') throw new Error('Invalid direction');

  // The cost model is deliberately simple. The point is that a request can be
  // priced before any work happens, and that price has a ceiling.
  const cost = pageSize * (params.sort === 'amount' ? 2 : 1);
  if (cost > MAX_COST) throw new Error('Query too expensive');
  return {
    page,
    pageSize,
    offset: (page - 1) * pageSize,
    column: COLUMNS[params.sort],
    direction: params.direction,
    cost,
  };
}

export function boundedOffset(query: SafeQuery, totalRows: number): number {
  // A huge offset still walks many rows in a database even when the page is
  // small. Refuse deep pagination instead of pretending it is cheap.
  if (query.offset > totalRows) throw new Error('Page out of range');
  return query.offset;
}
