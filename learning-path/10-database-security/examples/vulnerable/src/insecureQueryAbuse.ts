/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * No LIMIT, no timeout, no pool cap, a wait cycle and a blocking migration.
 * Nothing actually connects to a database.
 */

export function query(table: string): string {
  return `SELECT * FROM ${table}`; // all rows, every time
}

export function statementTimeout(_elapsedMs: number): boolean {
  return true; // no timeout at any duration
}

export function poolHasCapacity(_inUse: number, _max: number): boolean {
  return true; // infinite connections
}

export function waitGraph(): Record<string, string> {
  return { a: 'b', b: 'a' }; // a deadlock
}

export function migration(statement: string): boolean {
  // DROP and blocking CREATE INDEX are waved through.
  return statement.length > 0;
}
