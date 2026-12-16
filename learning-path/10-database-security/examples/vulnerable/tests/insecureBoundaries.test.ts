import { describe, expect, it } from 'vitest';
import {
  outboxEvent,
  regionalBoundary,
  rotationReady,
  serviceMayRead,
} from '../src/insecureBoundaries.js';

/** A shared database with no service, region or message boundaries. */
describe('vulnerable data boundaries (demonstration only)', () => {
  it('every service can read every schema', () => {
    expect(serviceMayRead('orders', 'billing', 'invoices')).toBe(true);
    expect(regionalBoundary('eu', 'us')).toBe(true);
  });

  it('events lose tenant context and rotation is a no-op', () => {
    expect(outboxEvent({ id: 'o1' })).toEqual({ id: 'o1' });
    expect(rotationReady()).toBe(true);
  });
});
