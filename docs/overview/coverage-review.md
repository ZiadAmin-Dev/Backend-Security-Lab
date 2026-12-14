# Security Coverage Review

This document records the curriculum coverage review performed for the comprehensive documentation upgrade. It explains what was checked, which authoritative sources were actually read, what gaps were found, and why the 21-stage structure was kept.

## Method

1. Read the existing curriculum, stage READMEs, overview docs, templates, ADRs, progress, and reference/case-study structure.
2. Read official standards and documentation to check whether important backend security domains were missing or only mentioned superficially.
3. Compared each stage against its learning objectives and against the special review areas in the upgrade task.
4. Decided where each missing topic belongs, preferring expansion of an existing stage over creation of a new stage.

This is a documentation and curriculum task. No lessons, applications, tests, or dependencies were added by this review.

## Sources actually consulted

All sources below were opened and read directly. The web-search skill CLI was unavailable (`websearch` and `uv` not on PATH), and the built-in web search returned HTTP 402, so `webfetch` was used to read publisher pages directly. No search snippets were used as evidence.

| Source | Version / date observed | Used for |
|---|---|---|
| [OWASP ASVS](https://asvs.owasp.org/) | 5.0.0, published 30 May 2025 | Requirement structure and versioned identifiers |
| [OWASP Top 10:2025](https://top10.owasp.org/2025/) | 2025 edition | Awareness categories A01–A10 |
| [OWASP API Security Top 10](https://owasp.org/API-Security/editions/2023/en/0x11-t10/) | 2023 edition | API1–API10 risk map |
| [OWASP WSTG](https://wstg.owasp.org/v4.2/) | v4.2 stable | Testing methodology and test categories |
| [OWASP SAMM](https://owasp.org/www-project-samm/) | v2.2.0 | Secure development process context |
| [OWASP Threat Modeling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html) | current page | Threat modeling process |
| [OWASP Attack Surface Analysis Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Attack_Surface_Analysis_Cheat_Sheet.html) | current page | Entry points and attack surface |
| [Node.js Security Best Practices](https://nodejs.org/en/learn/getting-started/security-best-practices) | current page | Runtime, process, and dependency risks |
| [PostgreSQL Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) | PostgreSQL 19 docs | RLS, BYPASSRLS, FORCE RLS, policy races, context |
| [Redis Security](https://redis.io/docs/latest/operate/oss_and_stack/management/security/) | current docs | Network exposure, ACLs, TLS, commands, untrusted input |
| [RFC 6749](https://www.rfc-editor.org/rfc/rfc6749) | October 2012 | OAuth 2.0 roles, flows, tokens, redirect validation |
| [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700) | January 2025, BCP 240 | OAuth security best practices: PKCE, exact redirects, mix-up, sender-constraining |
| [OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html) | Errata set 2, December 2023 | ID token claims, nonce, flow validation |
| [RFC 7519](https://www.rfc-editor.org/rfc/rfc7519) | May 2015 | JWT claims, validation, unsecured JWTs, trust decisions |
| [GitHub Actions hardening](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions) | current page | Secrets, script injection, untrusted checkout, action pinning |
| [Docker Engine security](https://docs.docker.com/engine/security/) | current page | Namespaces, cgroups, daemon, capabilities, rootless |
| [Kubernetes security overview](https://kubernetes.io/docs/concepts/security/overview/) | current page | Control plane, secrets, workload, admission, policies |

Earlier stages already consulted MDN CORS/Origin, Zod, TypeScript, NIST SSDF 1.1, and OWASP JS/TS cheat sheet; those readings remain valid for this review.

## Structural decision

The 21-stage structure (Stage 00–20) is kept. The review did not find a topic large enough, or poorly enough aligned with existing stages, to justify a new stage. Adding stages would fragment a coherent progression without improving learning quality.

Specific decisions:

- Redis and cache security stay primarily in Stage 19, with browser HTTP cache concepts in Stage 01 and backend caching effects in Stage 09/10 where relevant.
- PostgreSQL depth stays in Stage 10; distributed database boundaries are covered in Stage 19.
- Authentication lifecycle stays in Stage 04; token/session/OAuth depth stays in Stage 05; authorization depth stays in Stage 06.
- Security testing stays in Stage 18 and is referenced from practical stages rather than duplicated.
- No topic is renamed or moved only for style.

## Coverage findings by special area

### A — Database security (Stage 10)

The existing curriculum mentions RLS, least privilege, backups, and tenant isolation, but a stage README must define the depth needed for a backend engineer. The specification now calls for:

- separation of application, migration, administrative, and reporting accounts;
- role inheritance, grants, default privileges, and excessive privilege;
- `SECURITY DEFINER`, unsafe `search_path`, and dangerous extensions;
- RLS policy design, permissive versus restrictive policies, `FORCE ROW LEVEL SECURITY`, table owners, superusers, and `BYPASSRLS`;
- tenant context propagation and connection-pool context leakage;
- SQL injection, dynamic identifiers, expensive/unbounded queries, pool exhaustion, locks, deadlocks, and unsafe migrations;
- data classification, key management, backups, replicas, exports, query logs, masking, retention, and audit;
- database-per-service boundaries, shared database risks, regional isolation, workers, and secret rotation.

### B — Cache and Redis security (Stage 19)

The curriculum mentioned cache poisoning and tenant separation but did not define the depth. The specification now requires coverage of cross-user/cross-tenant key leakage, key collisions, private versus shared caches, `Cache-Control`/`Vary`, cache poisoning and deception, unkeyed input, unsafe invalidation, Redis network exposure, ACLs, dangerous commands, TLS, persistence/backups, replication, Pub/Sub, Lua considerations, sessions/tokens in Redis, stale authorization decisions, distributed rate limits, and cache stampedes. Reliability concerns are included only where they affect a security boundary.

### C — Authentication and session security (Stages 04–05)

The specification now requires the full credential and token lifecycle: password storage and reset abuse, MFA enrollment/recovery/fatigue, account takeover, credential stuffing and spraying, session fixation/hijacking/rotation/revocation, idle and absolute expiry, concurrent sessions, invalidation after password or privilege changes, cookie attributes, JWT algorithm/key selection, `kid` validation, JWKS trust, issuer/audience/expiration/token-type checks, cross-token confusion, refresh rotation and family revocation, token replay, OAuth authorization code with PKCE, exact redirect URI matching, `state`/`nonce`, mix-up and open redirects, OIDC ID token validation, API keys, and distributed invalidation.

RFC 9700 changes earlier advice: the implicit grant and resource-owner password grant should not be used, PKCE is expected for public clients and recommended for confidential clients, redirect URIs need exact matching, and sender-constrained tokens or refresh rotation matter for token replay.

### D — Authorization (Stage 06)

The specification now covers RBAC, ABAC, ReBAC, ACLs, policy-based authorization, BOLA/IDOR, BFLA, BOPLA, horizontal and vertical escalation, ownership checks, mass assignment, excessive exposure, tenant isolation, resource/field/function-level checks, permission inheritance, resource hierarchies, delegation and impersonation, service-to-service and background-job context, PEP/PDP where useful, authorization caching, stale permissions, TOCTOU, and confused deputy. It states explicitly that checks must be enforced at the correct boundary, not only in HTTP middleware.

### E — Distributed systems (Stage 19)

The specification now requires service identity, service-to-service authentication and authorization, mTLS and certificate rotation, Zero Trust assumptions, gateway versus service-level decisions, identity/tenant propagation, cross-service consistency, regional isolation, broker permissions, unauthorized producers/consumers, event forgery and replay, schema validation, poison messages and dead-letter queues, sensitive data in events, outbox/inbox security, distributed revocation and rate limiting, boundary mismatches, eventual consistency and stale permissions, secret rotation, and worker identity.

### F — Other explicitly verified topics

The review confirmed placement for request smuggling and parsing disagreement (Stage 01 with deeper testing in Stage 18), API schema abuse and unexpected fields (Stage 07/09), rate limits and resource consumption (Stage 09/13/14), upload and parser risks plus traversal and decompression bombs (Stage 11), SSRF with DNS rebinding, redirects, and metadata endpoints (Stage 12), command injection and unsafe process execution (Stage 02/07), XXE and SSTI (Stage 07), business logic abuse, replay, idempotency, TOCTOU and races (Stage 13), payment integrity (Stage 13 case study), cloud IAM and egress controls (Stage 15), secrets in logs/traces/metrics/CI (Stage 16/17), dependency confusion and build integrity (Stage 17), containers and runtime (Stage 15), and security testing/verification (Stage 18).

## Limitations of this review

This review does not claim complete coverage of every possible vulnerability. It records a reasoned, version-aware coverage of major backend security domains using authoritative sources. Standards evolve; requirements must be rechecked before a lesson claims conformance. OWASP Top 10 is treated as an awareness map, not a syllabus.

No implementation was started by this review. See the [progress tracker](../progress/progress.md) for actual stage status.
