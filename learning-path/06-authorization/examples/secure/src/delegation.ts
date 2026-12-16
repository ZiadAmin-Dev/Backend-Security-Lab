/**
 * Confused deputy, service identity and impersonation.
 *
 * A reporting service is allowed to read all orders. A caller asks it to
 * export some. The trap: the service uses *its own* permission and never
 * checks whether the caller could read those orders. The service becomes a
 * deputy confused about whose authority it is using.
 *
 * Two related mistakes live here too: trusting an `X-User-Id` header as
 * identity, and impersonating someone without an explicit grant and an audit
 * record. Internal location is never proof of authorization.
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
    // Even a trusted service must be authorized for the action. This is
    // service-to-service authorization, not "it is internal so it is fine".
    if (!service.allowedActions.includes('report:export')) throw new ForbiddenError('Forbidden');

    // The service's power does not replace the caller's. We check each object
    // against the caller's own permission before returning it.
    const exported: Array<{ id: string; totalCents: number }> = [];
    for (const id of orderIds) {
      const order = orders.find((candidate) => candidate.id === id);
      if (order === undefined || !callerMayRead(caller, order)) throw new ForbiddenError('Forbidden');
      exported.push({ id: order.id, totalCents: order.totalCents });
    }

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
  // Identity comes from the verified session or token context. A header such
  // as X-User-Id is attacker-controlled text and is ignored completely.
  const principal = context.principal;
  if (principal === undefined) throw new ForbiddenError('Forbidden');
  return principal;
}

export interface Impersonation {
  readonly principal: Principal;
  readonly audit: { actorId: string; targetId: string; reason: string };
}

export function impersonate(actor: Principal, target: Principal, reason: string): Impersonation {
  // Impersonation is a privileged action in its own right. It needs an
  // explicit grant, a recorded reason, and an audit trail that names both.
  if (!actor.roles.includes('global-admin')) throw new ForbiddenError('Forbidden');
  if (reason.trim().length < 8) throw new Error('Reason is required');
  return {
    principal: { ...target },
    audit: { actorId: actor.id, targetId: target.id, reason },
  };
}
