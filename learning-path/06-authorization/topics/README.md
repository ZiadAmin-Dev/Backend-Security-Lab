# Stage 06 topic notes

The stage README gives the map and shared theory. These notes give the depth for each insecure/secure pair. Open one when you want to understand *why* a file is unsafe and *how* the other one fixes it.

| Note | Question it answers |
|---|---|
| [01 — Access control models](01-access-control-models.md) | What do RBAC, ABAC, ReBAC and ACL actually decide, and why deny by default? |
| [02 — BOLA and IDOR](02-bola-idor.md) | Why is an ownership check in the query, not after it? |
| [03 — Function-level authorization](03-function-level.md) | Why does a valid role still not grant every endpoint or verb? |
| [04 — Property-level authorization](04-property-level.md) | How do allowlists stop mass assignment and excessive exposure? |
| [05 — Multi-tenant isolation](05-tenant-isolation.md) | How does tenant context survive queries, caches and jobs? |
| [06 — Enforcement points](06-enforcement-points.md) | Why are a route guard and a domain guard both needed? |
| [07 — Freshness and races](07-freshness-races.md) | How do stale decisions and check/use gaps cause authorization bypass? |
| [08 — Delegation](08-delegation.md) | Why does a privileged service need the caller's permission too? |

Each note follows the five-part Topic Explanation Guidelines in `AGENTS.md`: **The Problem**, **The Concept**, **Vulnerable Code**, **Secure Solution**, and **Verification**. A beginner should finish a note understanding the problem, the concept, the vulnerability and why the fix works. Every note links the code, its focused diagram and its tests.
