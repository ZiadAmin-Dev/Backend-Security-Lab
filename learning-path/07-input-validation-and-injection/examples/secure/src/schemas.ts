/**
 * Your boundary, in one schema.
 *
 * A TypeScript interface is a note to the compiler. This is a real gate:
 * unknown input goes in, a typed value comes out, or nothing does. Strict
 * objects reject fields the client invented — which is also how you stop
 * mass assignment before it starts.
 *
 * We validate syntax (types, lengths, allowed choices) and a little semantics
 * (no duplicate filters). Authorization and output encoding are still somebody
 * else's job. Do not make this schema do their work.
 */

import { z } from 'zod';

export const filterSchema = z.strictObject({
  field: z.enum(['status', 'owner']),
  value: z.string().min(1).max(50),
});

export const searchQuerySchema = z.strictObject({
  term: z.string().min(1).max(100),
  page: z.number().int().min(1).max(1000).default(1),
  sort: z.enum(['created', 'amount']).default('created'),
  filters: z.array(filterSchema).max(5).default([]),
});

export type SearchQuery = z.infer<typeof searchQuerySchema>;

export type ParseResult =
  | { readonly ok: true; readonly value: SearchQuery }
  | { readonly ok: false; readonly error: string };

export function parseSearchQuery(input: unknown): SearchQuery {
  // Throws on bad input. Good for internal callers that want an exception.
  return searchQuerySchema.parse(input);
}

export function tryParseSearchQuery(input: unknown): ParseResult {
  const result = searchQuerySchema.safeParse(input);
  if (!result.success) {
    // One generic message. The detailed Zod issues stay inside — leaking them
    // would hand an attacker a map of our schema.
    return { ok: false, error: 'Invalid request' };
  }
  // Semantics the schema cannot express neatly: the same field twice makes no
  // sense, so refuse it rather than picking one silently.
  const fields = result.data.filters.map((filter) => filter.field);
  if (new Set(fields).size !== fields.length) return { ok: false, error: 'Duplicate filter' };
  return { ok: true, value: result.data };
}
