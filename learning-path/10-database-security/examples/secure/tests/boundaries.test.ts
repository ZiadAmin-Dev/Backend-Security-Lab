import { describe, expect, it } from 'vitest';
import {
  outboxEvent,
  regionalBoundary,
  rotationReady,
  serviceMayRead,
  sharedDatabaseRisks,
  type ServiceGrant,
} from '../src/boundaries.js';

const grants: readonly ServiceGrant[] = [
  { service: 'orders', schema: 'orders', objects: ['orders', 'items'] },
  { service: 'billing', schema: 'billing', objects: ['invoices'] },
];

/** A shared database is a shared boundary. These tests check the grants, not the docs. */
describe('distributed data boundaries', () => {
  it('grants one service access to its own schema only', () => {
    expect(serviceMayRead('orders', 'orders', 'orders', grants)).toBe(true);
    expect(serviceMayRead('orders', 'billing', 'invoices', grants)).toBe(false);
    expect(serviceMayRead('billing', 'orders', 'orders', grants)).toBe(false);
  });

  it('keeps region in the decision and names shared-DB risks', () => {
    expect(regionalBoundary('eu', 'eu')).toBe(true);
    expect(regionalBoundary('eu', 'us')).toBe(false);
    expect(sharedDatabaseRisks(['orders', 'billing'])).toContain('shared credentials');
  });

  it('carries tenant and region in the outbox envelope', () => {
    const event = outboxEvent({ id: 'o1', tenantId: 't1' }, 'eu');
    expect(event.headers).toEqual({ tenant: 't1', region: 'eu' });
    expect(event.payload).toHaveProperty('tenantId', 't1');
  });

  it('requires all three rotation steps', () => {
    expect(rotationReady({ previousKeyRetained: true, oldCredentialRevoked: true, workersUpdated: true })).toBe(true);
    expect(rotationReady({ previousKeyRetained: true, oldCredentialRevoked: false, workersUpdated: true })).toBe(false);
  });
});
