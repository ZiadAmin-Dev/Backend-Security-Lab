/**
 * Your reporting service can read every order. A customer asks it to export
 * a few. If the service checks only its own permission, you have just built
 * a confused deputy — and handed the customer power they never had.
 *
 * So two authorities must say yes: the service, for the action; the caller,
 * for every object. "It came from inside" is a location, not a permission.
 * Same story for identity headers and impersonation — see below.
 */

export interface Principal {
  readonly id: string;
  readonly tenantId: string;
  readonly roles: readonly string[];
}

export interface ServiceIdentity {
  readonly id: string;
  readonly allowedActions: readonly string[];
}

export interface Order {
  readonly id: string;
  readonly tenantId: string;
  readonly totalCents: number;
}

export class ForbiddenError extends Error {
  override readonly name = 'ForbiddenError';
}

export type CallerPolicy = (caller: Principal, order: Order) => boolean;

export function createReportingService(orders: readonly Order[], service: ServiceIdentity) {
  const audit: Array<{ actorId: string; serviceId: string; orderIds: readonly string[] }> = [];

  function exportOrders(
    caller: Principal,
    orderIds: readonly string[],
    callerMayRead: CallerPolicy,
  ): Array<{ id: string; totalCents: number }> {
    // Even the service needs a grant. Being internal is not a badge.
    if (!service.allowedActions.includes('report:export')) throw new ForbiddenError('Forbidden');

    // Here is the trick: the service's power is a condition, never a
    // substitute. Borrowing it must not make this caller entitled.
    const exported: Array<{ id: string; totalCents: number }> = [];
    for (const id of orderIds) {
      const order = orders.find((candidate) => candidate.id === id);
      if (order === undefined || !callerMayRead(caller, order)) throw new ForbiddenError('Forbidden');
      exported.push({ id: order.id, totalCents: order.totalCents });
    }

    // Write it down. "Who asked for what" is the only thing that makes an
    // incident explainable afterwards.
    audit.push({ actorId: caller.id, serviceId: service.id, orderIds: [...orderIds] });
    return exported;
  }

  function auditLog(): readonly { actorId: string; serviceId: string; orderIds: readonly string[] }[] {
    return audit;
  }

  return { exportOrders, auditLog };
}

export function resolvePrincipal(
  context: { readonly principal?: Principal },
  _headers: Readonly<Record<string, string>>,
): Principal {
  // `X-User-Id`? Attacker-controlled text. Ignore it completely. Identity
  // comes from the verified session or token context — or nowhere.
  const principal = context.principal;
  if (principal === undefined) throw new ForbiddenError('Forbidden');
  return principal;
}

export interface Impersonation {
  readonly principal: Principal;
  readonly audit: { actorId: string; targetId: string; reason: string };
}

export function impersonate(actor: Principal, target: Principal, reason: string): Impersonation {
  // Impersonation is a privileged act in its own right. Explicit grant, real
  // reason, recorded trail — names both people. "just because" is not a reason.
  if (!actor.roles.includes('global-admin')) throw new ForbiddenError('Forbidden');
  if (reason.trim().length < 8) throw new Error('Reason is required');
  return {
    principal: { ...target },
    audit: { actorId: actor.id, targetId: target.id, reason },
  };
}
