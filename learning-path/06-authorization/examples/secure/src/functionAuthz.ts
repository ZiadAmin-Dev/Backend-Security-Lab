/**
 * Function-level authorization (BFLA / vertical escalation).
 *
 * Object-level checks answer "may you touch THIS order?". Function-level
 * checks answer "may you call THIS operation at all?". You need both: a
 * perfectly scoped query is no help if a customer can reach the export or
 * refund endpoint in the first place.
 *
 * The rule is deny by default. An unknown route, an unexpected HTTP method or
 * an unknown role all produce the same failure. That consistency is a control,
 * not an inconvenience.
 */

import { createRbac, type Principal } from './models.js';

export class ForbiddenError extends Error {
  override readonly name = 'ForbiddenError';
}

export type Action =
  | 'order:read'
  | 'order:refund'
  | 'order:export'
  | 'admin:users:list'
  | 'order:approve';

const roles = createRbac(
  {
    customer: { permissions: ['order:read'] },
    'tenant-admin': {
      permissions: ['order:refund', 'order:export'],
      inherits: ['customer'],
    },
    'global-admin': {
      permissions: ['admin:users:list'],
      inherits: ['tenant-admin'],
    },
    requester: { permissions: ['order:read'] },
    approver: { permissions: ['order:approve'] },
  },
  {
    // One person must not be able to create a request and approve it. Holding
    // both roles cancels the approval permission entirely.
    conflictingRoleSets: [['requester', 'approver']],
  },
);

export function actionForRequest(method: string, path: string): Action | null {
  // Map real requests to named permissions. If we cannot name the action, we
  // refuse it. This closes the "change GET to DELETE and reach admin code" trick.
  if (method === 'GET' && path === '/api/admin/users') return 'admin:users:list';
  if (method === 'GET' && path === '/api/orders/export') return 'order:export';
  if (method === 'POST' && /^\/api\/orders\/[^/]+\/refund$/.test(path)) return 'order:refund';
  if (method === 'POST' && /^\/api\/orders\/[^/]+\/approve$/.test(path)) return 'order:approve';
  if (method === 'GET' && /^\/api\/orders\/[^/]+$/.test(path)) return 'order:read';
  return null;
}

export function authorize(principal: Principal, action: Action | null): void {
  // Same error for an unmapped action, a missing role and a conflicting role.
  // The caller learns only "no", which is all a legitimate client needs.
  if (action === null || !roles.permits(principal.roles, action)) {
    throw new ForbiddenError('Forbidden');
  }
}

export function authorizeRequest(principal: Principal, method: string, path: string): void {
  authorize(principal, actionForRequest(method, path));
}
