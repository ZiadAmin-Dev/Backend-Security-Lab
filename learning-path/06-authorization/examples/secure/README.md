# Secure authorization examples

Eight focused modules map to the Stage 06 roadmap topics:

| Module | Topics |
|---|---|
| `models.ts` | RBAC, ABAC, ReBAC, ACL, inheritance, deny by default, separation of duties |
| `ownership.ts` | BOLA, IDOR, horizontal escalation, owner/tenant scoped queries, consistent denial |
| `functionAuthz.ts` | BFLA, vertical escalation, verb and path mapping, conflicting roles |
| `fieldAuthz.ts` | BOPLA, mass assignment, excessive data exposure, read/write allowlists |
| `tenant.ts` | Tenant-aware queries, collision-free cache keys, background job context |
| `enforcement.ts` | PEP/PDP, route versus domain checks, policy deny overrides |
| `freshness.ts` | Authorization cache invalidation, epochs, TOCTOU re-check, async mutex |
| `delegation.ts` | Confused deputy, service grants, header spoofing, impersonation audit |

Comments are written conversationally to explain *why* each decision matters. There is no added runtime dependency: the field allowlist is hand-written on purpose, so Stage 07 can teach full runtime schema validation with Zod. All tenants, users and orders are fake and nothing contacts an external service.

Run from `learning-path/06-authorization/`:

```sh
npm install
npm test
npm run typecheck
```

## Limits

These are in-memory functions, not a running HTTP server. There is no real database, gateway, message broker, distributed lock or clock skew. The tests prove the modelled decisions only.
