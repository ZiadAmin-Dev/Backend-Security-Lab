# References — Stage 14

Sources consulted on 16 December 2026. Pages were fetched directly from the official sites; the `web-search` skill CLI was not installed in this environment, so the built-in page reader was used instead. Claims in the stage docs are tied to these sources below.

## Error handling

- [OWASP Cheat Sheet Series — Error Handling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html). Live page. Supports: reconnaissance through verbose errors, the goal of a generic response while details are logged server-side, 4xx for client mistakes and 5xx for server failures, and monitoring of 5xx rates. The framework examples are Java/.NET; the principle is framework-independent and is applied in TypeScript here.
- [RFC 9457 — Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457.html). Supports a structured problem document. The cheat sheet references RFC 7807, which RFC 9457 obsoletes.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — published 30 May 2025. The stage cites the standard for error and resilience requirements generally. Specific requirement IDs verified from the official CSV: **v5.0.0-1.3.12** (regex exponential backtracking / ReDoS), **v5.0.0-2.4.1** (anti-automation against quota exhaustion and DoS), **v5.0.0-4.2.5** (overly long headers causing DoS), **v5.0.0-5.2.1** (file size against DoS). An exact ASVS requirement ID for generic error messages was not verified from the source, so no such ID is claimed.

## Availability and resource protection

- [OWASP Cheat Sheet Series — Denial of Service Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html). Live page. Supports: availability as part of the CIA triad; slow HTTP attacks holding resources; cheap validation first; total request size limits; avoiding input-based resource allocation; catastrophic regex patterns such as `^(a+)+$`; linear engines or match timeouts; graceful degradation; single points of failure; request-read and absolute connection timeouts.
- [Node.js Security Best Practices — Denial of Service of HTTP server](https://nodejs.org/en/learn/getting-started/security-best-practices). Supports: socket error handlers, Slowloris, configuring `headersTimeout`, `requestTimeout`, `timeout`, `keepAliveTimeout`, and limiting sockets via `agent.maxSockets`, `agent.maxTotalSockets`, `agent.maxFreeSockets`, `server.maxRequestsPerSocket`.
- [Node.js HTTP API — `http.Server`](https://nodejs.org/api/http.html). Current docs (v26 at time of reading). Supports the timeout and request-limit properties used in the demo server.
- [PostgreSQL 19 — Client Connection Defaults](https://www.postgresql.org/docs/current/runtime-config-client.html). Current docs; PostgreSQL 19 was released 19 November 2026. Supports `statement_timeout`, `lock_timeout`, `transaction_timeout`, `idle_in_transaction_session_timeout` and `idle_session_timeout`; zero means disabled; setting these globally in `postgresql.conf` is not recommended.

## Resilience

- [AWS Builder Center — Timeouts, retries, and backoff with jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) (published 5 December 2019). Supports: timeouts as maximum wait; choosing values from downstream latency percentiles; retries as "selfish"; layered retries multiplying load (3⁵ = 243); capped exponential backoff; jitter to spread synchronized callers; retries only for idempotent operations; circuit breakers as one mitigation with testing and recovery costs.
- [Azure Architecture Center — Circuit Breaker pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker) (page updated 24 November 2026). Supports the closed/open/half-open state machine, fail-fast behavior, blocked requests exhausting resources, failure and success counters, monitoring, and graceful degradation with cached or default responses. This is design guidance, not a universal rule — the article lists cases where a breaker adds unnecessary complexity.

## Toolchain used for validation

- Node.js v24.15.0, npm 11.12.1.
- TypeScript 5.9.3 with `strict` and `noUncheckedIndexedAccess`.
- Vitest 5.1.2. The 3.x line was rejected because `npm audit` reported critical advisories in its dependencies; the version used installs with zero reported vulnerabilities.

## Scope note

The timing demonstration in Lab 3 uses one crafted input on one machine. It is evidence that a nested-quantifier pattern is costly, not a formal complexity proof or a benchmark of the secure pattern. Configuration checks in Lab 2 prove that properties were set, not that a live slow client was dropped.
