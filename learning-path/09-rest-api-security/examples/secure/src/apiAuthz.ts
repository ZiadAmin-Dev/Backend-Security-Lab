/**
 * API authorization: every endpoint checks, and the gateway is not enough.
 *
 * A gateway can stop anonymous traffic and coarse role violations. It cannot
 * know whether this caller owns order 123, or whether they may read a
 * particular field. Those checks belong in the service, next to the data.
 *
 * Denial is deliberately uniform: an unknown route, a missing identity, a
 * wrong role and somebody else's object all end in a small, boring response.
 */

export interface ApiIdentity {
  readonly id: string;
  readonly tenantId: string;
  readonly roles: readonly string[];
  readonly authenticated: boolean;
}

export interface ApiObject {
  readonly id: string;
  readonly ownerId: string;
  readonly tenantId: string;
}

const ROUTE_ROLES: Readonly<Record<string, string>> = {
  'GET /api/orders': 'customer',
  'GET /api/orders/:id': 'customer',
  'POST /api/orders/:id/refund': 'tenant-admin',
  'GET /api/admin/users': 'global-admin',
};

export function gatewayAllows(identity: ApiIdentity | undefined, route: string): boolean {
  // Coarse edge check: identity and a known route. This is useful, but it
  // says nothing about objects or fields. Do not stop here.
  return identity !== undefined && identity.authenticated && ROUTE_ROLES[route] !== undefined;
}

export function serviceAllows(
  identity: ApiIdentity | undefined,
  route: string,
  object?: ApiObject,
): number {
  const requiredRole = ROUTE_ROLES[route];
  if (requiredRole === undefined) return 404; // unknown route, no map leaked

  if (identity === undefined || !identity.authenticated) return 401;
  if (!identity.roles.includes(requiredRole)) return 403;

  // Object-level: tenant wall first, then ownership. A tenant admin may act
  // inside their tenant; a global admin is a separate, explicit grant.
  if (object !== undefined) {
    const inTenant = object.tenantId === identity.tenantId || identity.roles.includes('global-admin');
    const owns = object.ownerId === identity.id ||
      identity.roles.includes('tenant-admin') ||
      identity.roles.includes('global-admin');
    if (!inTenant || !owns) return 404; // same answer as "does not exist"
  }
  return 200;
}

export function readableFields(identity: ApiIdentity): readonly string[] {
  // Property-level: a customer never sees the internal note. An admin sees
  // more, but still not secrets that are not part of this endpoint's contract.
  return identity.roles.includes('tenant-admin')
    ? ['id', 'status', 'amountCents', 'internalNote']
    : ['id', 'status', 'amountCents'];
}

export function errorBody(status: number): { readonly error: string } {
  const messages: Readonly<Record<number, string>> = {
    401: 'Authentication required',
    403: 'Forbidden',
    404: 'Not Found',
  };
  // One message per status, with no route, object or policy detail.
  return { error: messages[status] ?? 'Request failed' };
}
