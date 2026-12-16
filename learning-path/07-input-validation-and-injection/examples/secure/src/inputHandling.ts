/**
 * The first hop: input arrives, and you are about to trust it.
 *
 * Validation answers "does this value meet our rules?". It does not make the
 * value safe to paste into SQL, HTML or a shell — those are different hops
 * with their own controls. Mixing them up is how "we validated it" becomes
 * the sentence right before an incident.
 *
 * Allowlist what you accept. Normalize before you compare. Bound size before
 * you parse. Never build a regular expression out of a string the caller sent.
 */

export interface InputLimits {
  readonly maxStringLength?: number;
  readonly maxArrayItems?: number;
}

export function normalizeText(value: string): string {
  // Two strings that look identical can be different byte sequences. Decide
  // one normalization policy (NFC here) and apply it before validation and
  // comparison. This is normalization, not "cleaning" — it does not make input
  // safe, it makes comparisons consistent.
  return value.normalize('NFC');
}

export function requireLength(value: string, max: number, field: string): string {
  if (value.length > max) throw new Error(`${field} is too long`);
  return value;
}

export function requireAllowlist(value: string, allowed: readonly string[], field: string): string {
  // Exact membership. Not "contains", not "starts with", not a regex built
  // from the value. A fixed choice is a fixed choice.
  if (!allowed.includes(value)) throw new Error(`${field} is not allowed`);
  return value;
}

export function requireByteSize(value: unknown, maxBytes: number): void {
  // Do this before buffering and parsing. A schema check afterwards cannot
  // save a parser that already chewed through a huge payload.
  const encoded = JSON.stringify(value) ?? '';
  if (Buffer.byteLength(encoded, 'utf8') > maxBytes) throw new Error('Request too large');
}

const PATTERNS = {
  slug: /^[a-z0-9-]{1,40}$/,
  identifier: /^[A-Za-z0-9_-]{1,64}$/,
} as const;

export type PatternKind = keyof typeof PATTERNS;

export function matchesPattern(kind: PatternKind, value: string): boolean {
  // Whole-value match against a pattern we wrote. `^...$` matters: a partial
  // match would let `abc<script>` through as "abc".
  return PATTERNS[kind].test(value);
}

export function isSafePatternSource(source: string): boolean {
  // A review helper, not a permission slip. `(a+)+` and friends can backtrack
  // catastrophically, so a pattern with a quantified group inside a quantifier
  // is rejected. We never compile a caller-supplied pattern anyway.
  return source.length <= 100 && !/\([^)]*[+*][^)]*\)[+*{]/.test(source);
}
