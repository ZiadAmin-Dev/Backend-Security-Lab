/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Return every stored field, keep personal data forever, and copy real-looking
 * values into test fixtures. All values below are synthetic.
 */

export function wholeRecord(record: Record<string, unknown>): Record<string, unknown> {
  // A new secret column appears in every response without anyone changing code.
  return record;
}

export function mask(_value: string): string {
  // "Masking" that changes nothing. The test database still holds real values.
  return _value;
}

export function shouldDelete(_createdAt: number, _now: number, _days: number): boolean {
  // Retention policy documented, never enforced.
  return false;
}
