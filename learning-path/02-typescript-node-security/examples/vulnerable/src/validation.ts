/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Two local functions that show common JavaScript/TypeScript mistakes:
 * a compile-time cast used as if it were runtime validation, and an unsafe
 * recursive merge that can pollute Object.prototype. Never deploy this code.
 */

export interface CreateUserInput {
  email: string;
  role: 'user' | 'admin';
  displayName: string;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function register(body: unknown): Record<string, unknown> {
  // Flaw: `as` only tells the compiler what to assume. It checks nothing.
  const input = body as CreateUserInput;
  return { ...input };
}

export function mergeSettings(
  target: Record<string, unknown>,
  source: Record<string, unknown>,
): Record<string, unknown> {
  for (const key of Object.keys(source)) {
    const value = source[key];
    if (isPlainObject(value)) {
      // Flaw: reading target['__proto__'] returns Object.prototype, so the
      // recursive merge writes attacker-controlled fields onto it.
      const current = target[key];
      const next = isPlainObject(current) ? current : {};
      target[key] = mergeSettings(next, value);
    } else {
      target[key] = value;
    }
  }
  return target;
}
