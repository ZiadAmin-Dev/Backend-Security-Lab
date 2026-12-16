# 03 — Function-level authorization (BFLA)

## 1. The Problem

A customer calls `GET /api/invites/abc` and sees an invitation. They change the verb to `POST` and call `/api/invites/new` with `role: admin` in the body. The endpoint exists, the user is logged in, and nothing checks whether customers may create admin invites. This is **Broken Function Level Authorization (BFLA)** — OWASP API5:2023.

The lesson: a correct object check does not help if the caller can reach a privileged function in the first place.

## 2. The Concept

Function-level authorization decides whether an operation may be invoked: export all users, refund an order, change a role, delete an account. It is vertical: it separates roles and groups.

Common failure patterns:

- Guessing an endpoint (`/api/admin/users/all`) that was never gated.
- Changing an HTTP method from `GET` to `DELETE` to reach different code.
- Assuming that a path under `/api/admins` is the only admin path — admin functions are often mixed into ordinary controllers.
- Checking a role in the browser or in an API gateway only, and letting any internal request through.

The fix is a consistent authorization module invoked by every business function, with **deny by default**: unmapped actions, unexpected methods and unknown roles all fail the same way. **Separation of duties** also belongs here — the system may refuse an action when one principal holds two conflicting roles.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureFunctionAccess.ts`](../examples/vulnerable/src/insecureFunctionAccess.ts):

```ts
if (path.startsWith('/api/admin/')) {
  return adminAction(body); // a guessed path is enough
}
if (method === 'POST' && /^\/api\/orders\/[^/]+\/refund$/.test(path)) {
  return 'refunded'; // no role check at all
}
```

Why it fails: the route decides which code runs, but nothing decides whether the caller is entitled to that code. Any authenticated user who learns the path gets the function.

## 4. Secure Solution

[`examples/secure/src/functionAuthz.ts`](../examples/secure/src/functionAuthz.ts) maps requests to named permissions and denies anything it cannot name:

```ts
export function actionForRequest(method: string, path: string): Action | null {
  if (method === 'GET' && path === '/api/admin/users') return 'admin:users:list';
  if (method === 'POST' && /^\/api\/orders\/[^/]+\/refund$/.test(path)) return 'order:refund';
  return null; // unknown route or method: deny
}

export function authorize(principal: Principal, action: Action | null): void {
  if (action === null || !roles.permits(principal.roles, action)) {
    throw new ForbiddenError('Forbidden');
  }
}
```

The role table reuses `createRbac` from [01 — Access control models](01-access-control-models.md), including inheritance and the `requester`/`approver` conflict. One error message covers an unmapped action, a missing role and a conflicting role. That is deliberate: the caller learns "no" and nothing about the policy.

## 5. Verification

[`examples/secure/tests/functionAuthz.test.ts`](../examples/secure/tests/functionAuthz.test.ts) proves that a customer may read an order but not export it, that changing `GET` to `DELETE` produces no mapped action, that a guessed admin path is refused even for a global admin, that refund needs the right role, and that holding both conflicting roles cancels approval. [`examples/vulnerable/tests/insecureFunctionAccess.test.ts`](../examples/vulnerable/tests/insecureFunctionAccess.test.ts) shows the same requests succeeding.

**Key takeaways:** map every route and verb to a named permission; deny what you cannot name; do not infer admin from a URL; combine function checks with object checks.

Diagram: [03 — BFLA and BOPLA](../diagrams/03-bfla-bopla.md). Sources: [OWASP API5:2023](https://owasp.org/API-Security/editions/2023/en/0xa5-broken-function-level-authorization/), [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html).
