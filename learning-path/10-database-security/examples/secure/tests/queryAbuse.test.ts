import { describe, expect, it } from 'vitest';
import {
  boundedLimit,
  isolationPrevents,
  migrationIsSafe,
  poolHasCapacity,
  wouldDeadlock,
  withinStatementTimeout,
} from '../src/queryAbuse.js';

/** Each helper is a bound the database cannot impose on itself without you. */
describe('query and transaction abuse', () => {
  it('bounds limits, time and pool use', () => {
    expect(boundedLimit(99999999, 100)).toBe(100);
    expect(boundedLimit('100', 100)).toBe(100);
    expect(withinStatementTimeout(900, 1000)).toBe(true);
    expect(withinStatementTimeout(1100, 1000)).toBe(false);
    expect(poolHasCapacity(8, 10)).toBe(true);
    expect(poolHasCapacity(10, 10)).toBe(false);
  });

  it('finds a deadlock cycle', () => {
    expect(wouldDeadlock({ a: 'b', b: 'a' })).toBe(true);
    expect(wouldDeadlock({ a: 'b' })).toBe(false);
  });

  it('describes what each isolation level prevents', () => {
    expect(isolationPrevents('READ COMMITTED', 'dirty')).toBe(true);
    expect(isolationPrevents('READ COMMITTED', 'nonrepeatable')).toBe(false);
    expect(isolationPrevents('REPEATABLE READ', 'nonrepeatable')).toBe(true);
    expect(isolationPrevents('REPEATABLE READ', 'anomaly')).toBe(false);
    expect(isolationPrevents('SERIALIZABLE', 'anomaly')).toBe(true);
  });

  it('refuses destructive and blocking migrations', () => {
    expect(migrationIsSafe('DROP TABLE orders')).toBe(false);
    expect(migrationIsSafe('CREATE INDEX idx ON orders(id)')).toBe(false);
    expect(migrationIsSafe('CREATE INDEX CONCURRENTLY idx ON orders(id)')).toBe(true);
  });
});
