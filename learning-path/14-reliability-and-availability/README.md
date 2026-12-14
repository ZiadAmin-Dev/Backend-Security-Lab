# Stage 14 — Error Handling, Reliability, and Availability Security

**Status:** Planned — no lessons are implemented yet.

## 1. Stage Overview

This stage teaches how failures can leak information or let ordinary requests exhaust a service. It matters because availability is a security property and verbose errors help attackers. The stage relates to error boundaries, timeouts, connection pools, ReDoS, retry storms, and graceful degradation. After completing it, the learner can design safe failures and bounded work.

## 2. Prerequisites

- [Stage 07](../07-input-validation-and-injection/README.md) — input complexity and ReDoS basics.
- [Stage 09](../09-rest-api-security/README.md) — resource limits.
- [Stage 13](../13-business-logic-security/README.md) — abuse controls.

## 3. Learning Objectives

- Translate internal errors into generic external responses while keeping detailed internal diagnostics.
- Explain stack trace exposure and sensitive data in error messages.
- Distinguish fail-open from fail-closed and choose safe defaults.
- Apply timeouts at HTTP, database, and outbound call boundaries.
- Prevent connection pool exhaustion, memory/CPU exhaustion, and event-loop blocking.
- Bound concurrency, request size, and regular expression complexity.
- Use backoff, jitter, circuit breakers, backpressure, and graceful degradation.
- Verify failure behavior with tests for expected failures and malicious inputs.

## 4. Topics and Subtopics

**Error handling.** Domain, application, and infrastructure errors are different. Translate at boundaries: clients receive stable, generic messages; operators get structured internal diagnostics. Cleanup must happen on every path. Fail-closed is appropriate for authorization decisions; some read paths may degrade safely.

**Resource protection.** Idle and slow connections, database timeouts, pool limits, unbounded work, ReDoS, large bodies, and many concurrent requests. Limits must exist at each layer that can be exhausted.

**Resilience.** Retry storms amplify outages. Exponential backoff with jitter, circuit breakers, backpressure, dependency isolation, and graceful degradation reduce cascading failure. These patterns have security value when they stop resource exhaustion.

## 5. Practical Backend Context

Use a local service with a deliberately slow endpoint, an unsafe regex, an unbounded query, and a mocked failing dependency. Bind to `127.0.0.1` and use synthetic data.

## 6. Practical Labs and Implementation Plan

- **Lab 1 — Error exposure:** stack traces and SQL details versus a mapped generic response with a correlation ID.
- **Lab 2 — Slow clients and timeouts:** headers/request timeouts and dropped idle connections.
- **Lab 3 — ReDoS and body limits:** catastrophic regex versus bounded input and safer patterns.
- **Lab 4 — Retry storms:** naive retries versus backoff, jitter, circuit breaker, and dependency isolation.
- **Design exercise:** classify each failure mode as fail-open or fail-closed and justify the choice.

## 7. Testing and Verification

Test that errors do not leak internals, failing dependencies are isolated, sizes and concurrency are bounded, and timeouts fire. Measure that retry volume falls under load. State which tests prove behavior and which only check configuration.

## 8. Common Mistakes and Misconceptions

- Returning stack traces to clients.
- Logging raw errors containing secrets.
- Leaving timeouts at framework defaults.
- Retrying immediately without jitter.
- Treating availability as purely an operational concern.
- Failing open on authorization errors.

## 9. References

- [OWASP Error Handling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html) — error mapping.
- [Node.js Security Best Practices](https://nodejs.org/en/learn/getting-started/security-best-practices) — DoS and timeouts.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — error and resilience requirements.

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 14](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-14--error-handling-reliability-and-availability-security)
- [Progress](../../docs/progress/progress.md)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
