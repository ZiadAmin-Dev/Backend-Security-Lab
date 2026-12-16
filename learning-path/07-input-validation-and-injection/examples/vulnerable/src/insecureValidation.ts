/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Four mistakes in one small file, because they tend to travel together:
 * a type assertion pretending to be validation, a blocklist, no size limit,
 * and a regular expression chosen by the caller. Watch each one fail.
 */

/** A TypeScript interface vanishes at runtime. This "validation" is a comment. */
export interface SearchInput {
  term: string;
  role: string;
}

export function acceptBody(body: unknown): SearchInput {
  // The attacker decides what this object contains. `as` tells the compiler
  // to stop complaining; it checks nothing at runtime.
  return body as SearchInput;
}

export function looksClean(value: string): boolean {
  // Blocklist: ban one naughty word, welcome every other trick. Also rejects
  // legitimate names containing the banned sequence. Lose-lose.
  return !value.toLowerCase().includes('<script');
}

export function allowRegex(pattern: string): RegExp {
  // The caller picks the pattern. `^(a+)+$` against a long string of a's plus
  // '!' is the classic backtracking trap. We never run it in the tests — the
  // lesson is that allowing user-chosen patterns is already the bug.
  return new RegExp(pattern);
}

export function normalizeThenCompare(a: string, b: string): boolean {
  // Different Unicode forms, same visible text. Compare without a shared
  // normalization policy and two identifiers can look equal but compare false.
  return a === b;
}
