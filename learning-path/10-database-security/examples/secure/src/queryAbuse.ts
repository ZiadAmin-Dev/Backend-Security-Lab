/**
 * A database will happily do exactly what an expensive query asks. Bounds are
 * yours to set: row limits, statement timeouts, pool caps and isolation levels.
 *
 * The default `READ COMMITTED` takes a fresh snapshot per statement, which can
 * miss rows that changed during a multi-step check. `REPEATABLE READ` gives a
 * stable view but requires retries. `SERIALIZABLE` prevents anomalies and also
 * requires retries. Locks and deadlocks are the cost of getting this wrong.
 */

export type Isolation = 'READ COMMITTED' | 'REPEATABLE READ' | 'SERIALIZABLE';

export function boundedLimit(requested: unknown, maximum: number): number {
  if (typeof requested !== 'number' || !Number.isInteger(requested) || requested < 1) return maximum;
  return Math.min(requested, maximum); // never trust a caller for the ceiling
}

export function withinStatementTimeout(elapsedMs: number, maxMs: number): boolean {
  return elapsedMs <= maxMs;
}

export function poolHasCapacity(inUse: number, maxConnections: number): boolean {
  // A pool with no cap lets a burst of requests exhaust the database's own
  // connection slots. Reserve room for admin access.
  return inUse < maxConnections - 1;
}

export function wouldDeadlock(waitsFor: Readonly<Record<string, string>>): boolean {
  // Follow the wait graph. Any cycle is a deadlock waiting to happen.
  for (const start of Object.keys(waitsFor)) {
    let current = waitsFor[start];
    const seen = new Set<string>([start]);
    while (current !== undefined) {
      if (seen.has(current)) return true;
      seen.add(current);
      current = waitsFor[current];
    }
  }
  return false;
}

export function isolationPrevents(level: Isolation, phenomenon: 'dirty' | 'nonrepeatable' | 'anomaly'): boolean {
  if (phenomenon === 'dirty') return true; // PostgreSQL never allows dirty reads
  if (phenomenon === 'nonrepeatable') return level !== 'READ COMMITTED';
  return level === 'SERIALIZABLE';
}

export function migrationIsSafe(statement: string): boolean {
  // Destructive or blocking migrations need a reviewed plan and a lock timeout.
  const upper = statement.toUpperCase().trim();
  if (/DROP TABLE|TRUNCATE|DROP COLUMN|ALTER COLUMN.SET NOT NULL/.test(upper)) return false;
  if (upper.startsWith('CREATE INDEX') && !upper.includes('CONCURRENTLY')) return false;
  return true;
}
