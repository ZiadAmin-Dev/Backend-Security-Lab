/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Function-level authorization is missing. The router decides what code runs
 * from the URL and verb alone, so changing a request reaches admin behaviour.
 * This is BFLA: the function was never gated by a role.
 */

export function handle(method: string, path: string, body: Record<string, unknown>): string {
  // A path prefix is not a permission check. Any caller who guesses /api/admin
  // lands here.
  if (path.startsWith('/api/admin/')) {
    return adminAction(body);
  }
  // The same order id with a different verb reaches a privileged operation.
  if (method === 'POST' && /^\/api\/orders\/[^/]+\/refund$/.test(path)) {
    return 'refunded';
  }
  return 'ok';
}

export function adminAction(_body: Record<string, unknown>): string {
  // In a real app this would export every user or create an admin account.
  return 'exported all users';
}
