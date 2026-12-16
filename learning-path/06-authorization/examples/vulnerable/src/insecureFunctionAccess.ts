/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * The router decides what code runs. Nobody decides whether YOU may run it.
 *
 * Guess an admin path, change a verb, and privileged code answers you. That is
 * BFLA: the function was never gated by a role at all.
 */

export function handle(method: string, path: string, body: Record<string, unknown>): string {
  // A path prefix is not a permission check. Guess `/api/admin/...` and the
  // admin code just runs. No secret knowledge required.
  if (path.startsWith('/api/admin/')) {
    return adminAction(body);
  }
  // Same order, different verb, new power. Try POST where you used GET.
  if (method === 'POST' && /^\/api\/orders\/[^/]+\/refund$/.test(path)) {
    return 'refunded';
  }
  return 'ok';
}

export function adminAction(_body: Record<string, unknown>): string {
  // In a real app this exports every user or creates an admin account.
  // Here it returns a polite string. The missing check is the lesson.
  return 'exported all users';
}
