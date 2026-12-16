/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Serve the file inline as HTML using the filename from the request. A CRLF
 * in that name adds headers of the attacker's choosing. Fake strings only.
 */

export function headers(declaredType: string, filename: string): Record<string, string> {
  return {
    'Content-Type': declaredType, // client-controlled, so HTML can execute
    'Content-Disposition': `inline; filename="${filename}"`,
  };
}
