# 01 — API inventory and versioning

## 1. The Problem

A brute-force defence lives in a component in front of `api.example.com`. A researcher finds `beta.api.example.com` running the same password reset with no rate limit and guesses the six-digit token. The documentation listed only the main host. A debug route left in the production build returns every user. Neither entry point was ever reviewed.

An attacker finds endpoints through DNS, search engines, old client apps and documentation leaks — not through your API reference.

## 2. The Concept

**Improper inventory management** (OWASP API9:2023) means you do not know which API hosts and versions run, what environment and exposure each has, who may reach them, or when they retire. Related blind spots:

- **Documentation** — out-of-date docs make vulnerabilities hard to find and fix. Generate documentation from code or deployment config, and restrict who can see it.
- **Data flows** — sensitive data shared with third parties needs a business justification, an owner and an inventory.
- **Versioning** — each extra version expands the attack surface. Old versions often have older, weaker controls. Apply external protections to all exposed versions, not just the current one.
- **Non-production** — never use production data in test or staging. If you must, treat those hosts like production.

A router that only knows documented routes is better than one that dispatches any path it finds.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureInventory.ts`](../examples/vulnerable/src/insecureInventory.ts):

```ts
const routes = new Map([['/api/orders/debug', { allUsers: true }]]);
return routes.get(path) ?? null;
```

Why it fails: the debug route is reachable, the beta host is unlisted, and no method or version check stands between a request and the handler.

## 4. Secure Solution

[`examples/secure/src/inventory.ts`](../examples/secure/src/inventory.ts) records method, path, version, environment, exposure, deprecation, documentation status and auth requirement for every route:

- `undocumented()` surfaces deployed-but-unreviewed endpoints.
- `deprecatedExposed()` finds old public versions that need retirement or equivalent protections.
- `weakOutsideProduction()` flags non-production hosts holding production data without auth.
- `assertRouteAllowed` refuses unknown and retired routes with the same 404, so probing gets no map.
- `retire(version)` makes the decision explicit rather than silently deleting code.

## 5. Verification

[`examples/secure/tests/inventory.test.ts`](../examples/secure/tests/inventory.test.ts) checks unknown and deprecated routes, undocumented debug endpoints and weak staging hosts. The vulnerable tests show the debug route and beta host being reachable.

**Key takeaways:** inventory what actually runs; retire versions deliberately; protect every exposed version; keep production data out of non-production. Stage 17 covers dependency and supply-chain inventory; this note is about your own API surface.

Diagram: [01 — Inventory](../diagrams/01-inventory.md). Sources: [OWASP API9:2023](https://owasp.org/API-Security/editions/2023/en/0xa9-improper-inventory-management/), [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html).
