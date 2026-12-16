// SOLUTION 3 — complete corrected code for Exercise 3.
const MAX_TAG_LENGTH = 64;
const MAX_ITEMS = 50;
const MAX_DEPTH = 5;

export function validateTag(input: string): boolean {
  // One pass over the string. No nested quantifier, no backtracking.
  if (input.length === 0 || input.length > MAX_TAG_LENGTH) return false;
  for (const character of input) {
    if (character !== "a") return false;
  }
  return true;
}

function assertBounded(value: unknown, depth: number): void {
  if (depth > MAX_DEPTH) throw new Error("structure too deep");

  if (Array.isArray(value)) {
    if (value.length > MAX_ITEMS) throw new Error("too many items");
    for (const item of value) assertBounded(item, depth + 1);
    return;
  }

  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length > MAX_ITEMS) throw new Error("too many properties");
    for (const [, nested] of entries) assertBounded(nested, depth + 1);
  }
}

export function parseLimitedJson(raw: string, maxBytes: number): unknown {
  // Cheap size check before the expensive parse and recursion.
  if (Buffer.byteLength(raw, "utf8") > maxBytes) throw new Error("body too large");

  const value: unknown = JSON.parse(raw);
  assertBounded(value, 0);
  return value;
}
