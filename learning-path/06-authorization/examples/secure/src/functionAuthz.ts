/**
 * BOLA asks "may you touch this order?".
 *
 * BFLA asks the prior question: "may you even call this operation?" You need
 * both. A perfectly scoped query is no help if a customer can reach the
 * export or refund endpoint in the first place.
 *
 * The rule here is deny by default. An unmapped action, an odd HTTP verb or a
 * made-up role all produce the exact same refusal. That consistency is a
 * control, not an inconvenience.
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
    // Both roles? Then you cannot approve your own request. The two cancel
    // the power instead of stacking it. That is separation of duties.
    conflictingRoleSets: [['requester', 'approver']],
  },
);

export function actionForRequest(method: string, path: string): Action | null {
  // Guess `/api/admin/export_all`? Not on the map. No name, no access.
  // Change GET to DELETE on the export path? Also unnamed. Nice try.
  if (method === 'GET' && path === '/api/admin/users') return 'admin:users:list';
  if (method === 'GET' && path === '/api/orders/export') return 'order:export';
  if (method === 'POST' && /^\/api\/orders\/[^/]+\/refund$/.test(path)) return 'order:refund';
  if (method === 'POST' && /^\/api\/orders\/[^/]+\/approve$/.test(path)) return 'order:approve';
  if (method === 'GET' && /^\/api\/orders\/[^/]+$/.test(path)) return 'order:read';
  return null;
}

export function authorize(principal: Principal, action: Action | null): void {
  // One message for everything: an unknown action, a missing role, a conflict.
  // The caller learns "no" and gets no map of our policy. Good.
  if (action === null || !roles.permits(principal.roles, action)) {
    throw new ForbiddenError('Forbidden');
  }
}

export function authorizeRequest(principal: Principal, method: string, path: string): void {
  authorize(principal, actionForRequest(method, path));
}
