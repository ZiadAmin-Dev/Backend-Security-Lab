/**
 * Challenge solution — the repaired orders API.
 *
 * You brought six problems. This module answers all six in one place: scoped
 * objects, two authorities for an export, field allowlists, tenant-safe cache
 * keys and job context, and an audit trail. Everything is fake and in memory.
 * No network, no real tenants, no real money.
 */

export interface Principal {
  readonly id: string;
  readonly tenantId: string;
  readonly roles: readonly string[];
}

export interface Order {
  readonly id: string;
  readonly tenantId: string;
  readonly ownerId: string;
  readonly status: 'pending' | 'paid' | 'refunded';
  readonly totalCents: number;
  readonly internalNote: string;
  readonly riskScore: number;
}

export interface Profile {
  readonly id: string;
  readonly tenantId: string;
  displayName: string;
  email: string;
  readonly role: string;
  readonly isAdmin: boolean;
}

export interface ProfileView {
  readonly id: string;
  readonly displayName: string;
  readonly email: string;
  readonly role?: string;
}

export interface ServiceIdentity {
  readonly id: string;
  readonly allowedActions: readonly string[];
}

export class ForbiddenError extends Error {
  override readonly name = 'ForbiddenError';
}

export function createSecureOrdersApi(
  seedOrders: readonly Order[],
  seedProfiles: readonly Profile[],
  service: ServiceIdentity,
) {
  const orders = new Map(seedOrders.map((order) => [order.id, order]));
  const profiles = new Map(seedProfiles.map((profile) => [profile.id, { ...profile }]));
  const cache = new Map<string, unknown>();
  const audit: Array<{ callerId: string; serviceId: string; orderIds: readonly string[] }> = [];

  function tenantKey(tenantId: string, kind: string, id: string): string {
    // Structured components. A tenant id containing ":" cannot collide with
    // a different tenant and kind. No 2am delimiter debugging.
    return JSON.stringify([tenantId, kind, id]);
  }

  function mayReadOrder(caller: Principal, order: Order): boolean {
    // Tenant wall first. A tenant admin is powerful, but only in their own
    // house. Global admin is a separate badge, not something you inherit.
    if (order.tenantId !== caller.tenantId && !caller.roles.includes('global-admin')) return false;
    return (
      order.ownerId === caller.id ||
      caller.roles.includes('tenant-admin') ||
      caller.roles.includes('global-admin')
    );
  }

  function orderView(order: Order) {
    // Cherry-pick. Add a secret field to Order next month and it does not
    // suddenly become public API. You are welcome.
    return { id: order.id, status: order.status, totalCents: order.totalCents };
  }

  function readOrder(caller: Principal, orderId: string) {
    const order = orders.get(orderId);
    // Forbidden and missing look the same. No free id-existence oracle.
    if (order === undefined || !mayReadOrder(caller, order)) return null;
    return orderView(order);
  }

  function exportOrders(caller: Principal, orderIds: readonly string[]) {
    // Two authorities. The service's grant is a condition, never a
    // replacement for the caller's right to each object.
    if (!service.allowedActions.includes('report:export')) throw new ForbiddenError('Forbidden');
    const exported: Array<{ id: string; status: Order['status']; totalCents: number }> = [];
    for (const id of orderIds) {
      const order = orders.get(id);
      if (order === undefined || !mayReadOrder(caller, order)) throw new ForbiddenError('Forbidden');
      exported.push(orderView(order));
    }
    // Write it down. If this goes wrong later, someone must be able to say who
    // asked for what.
    audit.push({ callerId: caller.id, serviceId: service.id, orderIds: [...orderIds] });
    return exported;
  }

  const WRITABLE = new Set<string>(['displayName', 'email']);

  function profileView(caller: Principal, profile: Profile): ProfileView {
    const base = { id: profile.id, displayName: profile.displayName, email: profile.email };
    const admin = caller.roles.includes('tenant-admin') || caller.roles.includes('global-admin');
    // Same profile, different eyes. The admin sees the role. Nobody sees
    // isAdmin or tenantId through this view.
    return admin ? { ...base, role: profile.role } : base;
  }

  function updateProfile(
    caller: Principal,
    profileId: string,
    changes: Readonly<Record<string, unknown>>,
  ): ProfileView {
    const profile = profiles.get(profileId);
    // Object first, fields second. Safe fields do not make somebody else's
    // profile yours to edit.
    if (profile === undefined || profile.id !== caller.id || profile.tenantId !== caller.tenantId) {
      throw new ForbiddenError('Forbidden');
    }
    const updated = { ...profile };
    for (const [key, value] of Object.entries(changes)) {
      if (!WRITABLE.has(key) || typeof value !== 'string') continue;
      // Assign into known properties. Never spread caller input — that is how
      // `role`, `isAdmin` and `__proto__` used to sneak in.
      if (key === 'displayName') updated.displayName = value;
      if (key === 'email') updated.email = value;
    }
    profiles.set(profileId, updated);
    return profileView(caller, updated);
  }

  function viewProfile(caller: Principal, profileId: string): ProfileView {
    const profile = profiles.get(profileId);
    if (profile === undefined || profile.tenantId !== caller.tenantId) throw new ForbiddenError('Forbidden');
    return profileView(caller, profile);
  }

  function cacheReceipt(tenantId: string, orderId: string, value: unknown): void {
    cache.set(tenantKey(tenantId, 'receipt', orderId), value);
  }

  function readReceipt(tenantId: string, orderId: string): unknown {
    return cache.get(tenantKey(tenantId, 'receipt', orderId));
  }

  function dispatchReceiptJob(job: { jobId: string; orderId: string; tenantId?: string }): string {
    // No tenant? Stop. Do not search every tenant "just this once".
    if (typeof job.tenantId !== 'string' || job.tenantId.length === 0) {
      throw new Error('Missing tenant context');
    }
    const order = orders.get(job.orderId);
    if (order === undefined || order.tenantId !== job.tenantId) throw new ForbiddenError('Forbidden');
    cacheReceipt(job.tenantId, order.id, { totalCents: order.totalCents, status: 'queued' });
    return `queued:${job.tenantId}:${order.id}`;
  }

  function auditLog(): readonly { callerId: string; serviceId: string; orderIds: readonly string[] }[] {
    return audit;
  }

  return {
    readOrder,
    exportOrders,
    updateProfile,
    viewProfile,
    cacheReceipt,
    readReceipt,
    dispatchReceiptJob,
    auditLog,
  };
}
