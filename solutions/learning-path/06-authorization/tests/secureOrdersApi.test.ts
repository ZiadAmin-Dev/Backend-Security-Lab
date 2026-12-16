import { describe, expect, it } from 'vitest';
import {
  createSecureOrdersApi,
  ForbiddenError,
  type Order,
  type Principal,
  type Profile,
} from '../src/secureOrdersApi.js';

const orders: readonly Order[] = [
  { id: 'o1', tenantId: 't1', ownerId: 'alice', status: 'paid', totalCents: 500, internalNote: 'fraud review', riskScore: 9 },
  { id: 'o2', tenantId: 't1', ownerId: 'bob', status: 'paid', totalCents: 250, internalNote: 'vip', riskScore: 1 },
  { id: 'o3', tenantId: 't2', ownerId: 'carol', status: 'pending', totalCents: 900, internalNote: 'internal', riskScore: 2 },
];
const profiles: readonly Profile[] = [
  { id: 'alice', tenantId: 't1', displayName: 'Alice', email: 'alice@example.test', role: 'customer', isAdmin: false },
  { id: 'carol', tenantId: 't2', displayName: 'Carol', email: 'carol@example.test', role: 'customer', isAdmin: false },
];
const service = { id: 'lab-reporting', allowedActions: ['report:export'] };
const alice: Principal = { id: 'alice', tenantId: 't1', roles: ['customer'] };

function api() {
  return createSecureOrdersApi(orders, profiles, service);
}

/**
 * Alice is the probe again. Every test asks the same question: can she reach
 * something that belongs to somebody else? The answer had better be no, in
 * every single way we can think of.
 */
describe('Stage 06 challenge solution', () => {
  it('scopes object reads and hides internal fields', () => {
    const app = api();
    expect(app.readOrder(alice, 'o1')).toEqual({ id: 'o1', status: 'paid', totalCents: 500 });
    // Bob is a neighbour. Carol is another tenant. Neither is Alice.
    expect(app.readOrder(alice, 'o2')).toBeNull();
    expect(app.readOrder(alice, 'o3')).toBeNull();
    expect(app.readOrder(alice, 'missing')).toBeNull();
    // And the fraud note stays in the store where it belongs.
    expect(JSON.stringify(app.readOrder(alice, 'o1'))).not.toContain('internalNote');
  });

  it('does not let a caller borrow the service grant', () => {
    const app = api();
    expect(app.exportOrders(alice, ['o1'])).toEqual([{ id: 'o1', status: 'paid', totalCents: 500 }]);
    // Big service badge, small caller rights. The small rights win.
    expect(() => app.exportOrders(alice, ['o2'])).toThrow(ForbiddenError);
    expect(() => app.exportOrders(alice, ['o3'])).toThrow(ForbiddenError);
    // The one success that was allowed? Written down.
    expect(app.auditLog()).toEqual([{ callerId: 'alice', serviceId: 'lab-reporting', orderIds: ['o1'] }]);

    const ungranted = createSecureOrdersApi(orders, profiles, { id: 's', allowedActions: [] });
    // A service with no grant cannot export even a perfectly entitled object.
    expect(() => ungranted.exportOrders(alice, ['o1'])).toThrow(ForbiddenError);
  });

  it('ignores privileged and prototype-looking fields on write and read', () => {
    const app = api();
    const malicious = JSON.parse('{"displayName":"Alicia","role":"admin","isAdmin":true,"__proto__":{"isAdmin":true}}') as Record<string, unknown>;
    const view = app.updateProfile(alice, 'alice', malicious);
    // The name changed. Nothing else did. Nice try on the rest.
    expect(view.displayName).toBe('Alicia');
    expect(view.role).toBeUndefined();
    expect(JSON.stringify(view)).not.toContain('isAdmin');
    expect(JSON.stringify(view)).not.toContain('tenantId');

    const admin: Principal = { id: 'a', tenantId: 't1', roles: ['tenant-admin'] };
    expect(app.viewProfile(admin, 'alice').role).toBe('customer');
    // Carol lives in another tenant. Alice cannot peek at her profile.
    expect(() => app.viewProfile(alice, 'carol')).toThrow(ForbiddenError);
    expect(() => app.updateProfile({ ...alice, id: 'bob' }, 'alice', { displayName: 'X' })).toThrow(ForbiddenError);
  });

  it('keeps cache entries and jobs tenant-scoped', () => {
    const app = api();
    app.cacheReceipt('t1', 'o1', { totalCents: 500 });
    expect(app.readReceipt('t1', 'o1')).toEqual({ totalCents: 500 });
    // Same key, wrong tenant. Nothing. That is the wall working.
    expect(app.readReceipt('t2', 'o1')).toBeUndefined();

    // A job that forgot its tenant stops here. No guessing, no searching.
    expect(() => app.dispatchReceiptJob({ jobId: 'j1', orderId: 'o1' })).toThrow('Missing tenant context');
    expect(() => app.dispatchReceiptJob({ jobId: 'j1', orderId: 'o1', tenantId: 't2' })).toThrow(ForbiddenError);
    expect(app.dispatchReceiptJob({ jobId: 'j1', orderId: 'o1', tenantId: 't1' })).toBe('queued:t1:o1');
  });

  it('uses collision-free keys when a tenant id contains the separator', () => {
    const app = api();
    // "a:b" is a nasty tenant id. Watch it not collide with tenant "a".
    app.cacheReceipt('a:b', 'o1', 'from-a-b');
    app.cacheReceipt('a', 'b:o1', 'from-a');
    expect(app.readReceipt('a:b', 'o1')).toBe('from-a-b');
    expect(app.readReceipt('a', 'b:o1')).toBe('from-a');
  });
});
