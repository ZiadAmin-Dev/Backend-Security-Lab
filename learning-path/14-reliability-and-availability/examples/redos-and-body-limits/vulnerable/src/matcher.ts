// VULNERABLE — teaching example only.
export function isTagLine(input: string): boolean {
  // Nested quantifier. On "aaaa...!" the engine explores exponentially many splits.
  return /^(a+)+$/.test(input);
}

export function parseBody(raw: string): unknown {
  // No byte limit before parsing. The caller decides how much work we do.
  return JSON.parse(raw);
}
