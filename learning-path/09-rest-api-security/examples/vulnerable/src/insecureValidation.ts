/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Any method, any media type, any field, a whole stored object in the
 * response and an error message full of internal detail. Fake values only.
 */

export function accept(_method: string, _contentType: string | undefined, _body: unknown): string {
  // Nothing is checked. A PUT with text/plain still reaches the handler.
  return 'accepted';
}

export function render(record: Record<string, unknown>): Record<string, unknown> {
  // The internal note and anything else in the row ride along automatically.
  return record;
}

export function fail(parserMessage: string): { status: number; error: string } {
  // The client learns exactly how our parser works.
  return { status: 400, error: parserMessage };
}
