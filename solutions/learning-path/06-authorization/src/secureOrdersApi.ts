/**
 * Challenge solution — a repaired orders API.
 *
 * This composes the Stage 06 ideas into one small handler: object and tenant
 * scoping, a named permission with a paired service grant, field allowlists,
 * tenant-safe cache keys and job context, and an audit entry for privileged
 * exports. Everything is fake and in memory; no network, no real tenants.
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
    // Structured components: a tenant id containing ":" cannot collide with
    // a different tenant and kind.
    return JSON.stringify([tenantId, kind, id]);
  }

  function mayReadOrder(caller: Principal, order: Order): boolean {
    // The tenant wall comes first. A tenant admin's power stops at it; a
    // global admin needs a separate, explicit role.
    if (order.tenantId !== caller.tenantId && !caller.roles.includes('global-admin')) return false;
    return (
      order.ownerId === caller.id ||
      caller.roles.includes('tenant-admin') ||
      caller.roles.includes('global-admin')
    );
  }

  function orderView(order: Order) {
    // Cherry-pick. Internal fields never become response fields by accident.
    return { id: order.id, status: order.status, totalCents: order.totalCents };
  }

  function readOrder(caller: Principal, orderId: string) {
    const order = orders.get(orderId);
    if (order === undefined || !mayReadOrder(caller, order)) return null;
    return orderView(order);
  }

  function exportOrders(caller: Principal, orderIds: readonly string[]) {
    // Two authorities: the service has its own grant, and the caller must be
    // entitled to every object. Neither substitutes for the other.
    if (!service.allowedActions.includes('report:export')) throw new ForbiddenError('Forbidden');
    const exported: Array<{ id: string; status: Order['status']; totalCents: number }> = [];
    for (const id of orderIds) {
      const order = orders.get(id);
      if (order === undefined || !mayReadOrder(caller, order)) throw new ForbiddenError('Forbidden');
      exported.push(orderView(order));
    }
    audit.push({ callerId: caller.id, serviceId: service.id, orderIds: [...orderIds] });
    return exported;
  }

  const WRITABLE = new Set<string>(['displayName', 'email']);

  function profileView(caller: Principal, profile: Profile): ProfileView {
    const base = { id: profile.id, displayName: profile.displayName, email: profile.email };
    const admin = caller.roles.includes('tenant-admin') || caller.roles.includes('global-admin');
    // Reading the role is a separate decision from reading the base fields.
    // isAdmin and tenantId never appear in a view.
    return admin ? { ...base, role: profile.role } : base;
  }

  function updateProfile(
    caller: Principal,
    profileId: string,
    changes: Readonly<Record<string, unknown>>,
  ): ProfileView {
    const profile = profiles.get(profileId);
    // Object check comes before field rules.
    if (profile === undefined || profile.id !== caller.id || profile.tenantId !== caller.tenantId) {
      throw new ForbiddenError('Forbidden');
    }
    const updated = { ...profile };
    for (const [key, value] of Object.entries(changes)) {
      if (!WRITABLE.has(key) || typeof value !== 'string') continue;
      // Explicit assignment into known properties. No spread of caller input.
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
    // Fail closed: no tenant means no lookup, never "search everywhere".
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
