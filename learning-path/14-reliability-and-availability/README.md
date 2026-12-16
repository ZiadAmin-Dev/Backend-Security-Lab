# Stage 14 — Error Handling, Reliability, and Availability Security

**Status:** Published — four topic notes, four labs, exercises with full solutions, and verified tests. Learner completion is not recorded.

> **Lab safety — read first.** Every example here is intentionally flawed in its `vulnerable/` folder and runs locally only. Use synthetic data and dummy secrets. Never expose these examples to a public network and never run the load or timeout tests against a system you do not own. The deliberately slow endpoint binds to `127.0.0.1`. The `secure/` folders teach mitigations; they are not production-ready components.

## 1. Why this stage exists

Failures are part of every backend. What you do with them is a security decision. A stack trace in a response hands an attacker your framework version and file paths. A dependency with no timeout holds a connection open until the pool is empty. An immediate retry loop turns a small outage into a large one.

Availability is a security property: the "A" in the CIA triad. This stage teaches you to make failures boring — generic to clients, detailed internally, bounded in time and size, and isolated so one broken dependency does not take down the service.

Both a vulnerable and a secure version exist for every lab. The weak version lets you see the failure in a test; the secure version shows which specific change removes it. Neither is a drop-in production component.

## 2. Learning objectives

- Translate internal errors into generic external responses while keeping detailed internal diagnostics.
- Explain stack trace exposure and sensitive data in error messages.
- Distinguish fail-open from fail-closed and choose safe defaults.
- Apply timeouts at HTTP, database, and outbound call boundaries.
- Prevent connection pool exhaustion, memory/CPU exhaustion, and event-loop blocking.
- Bound concurrency, request size, and regular expression complexity.
- Use backoff, jitter, circuit breakers, backpressure, and graceful degradation.
- Verify failure behavior with tests for expected failures and malicious inputs.

## 3. Prerequisites

- [Stage 07](../07-input-validation-and-injection/README.md) — input complexity and ReDoS basics.
- [Stage 09](../09-rest-api-security/README.md) — resource limits.
- [Stage 13](../13-business-logic-security/README.md) — abuse controls.

## 4. Stage-level mental model

Four habits cover the stage:

1. **Translate at the boundary.** Clients get a stable, generic message and a correlation ID. Operators get structured detail with the same ID. Never send a stack, SQL text, or a secret in a response.
2. **Fail closed when the decision protects something.** A failed authorization check must deny. Fail open only where a safe reduced answer exists, such as serving cached read data, and document the choice.
3. **Bound everything that can be exhausted.** Time, body size, concurrency, regex complexity, and connection count each need a limit at the layer that owns the resource.
4. **Isolate failure.** Cap retries, back off with jitter, open a circuit when a dependency is failing, and degrade gracefully instead of cascading.

## 5. Vulnerable vs. secure — stage comparison

| Concern | Vulnerable assumption | Secure decision | What the test proves |
|---|---|---|---|
| Error response | Return the caught `Error` object | Map to a generic problem document + correlation ID; log detail internally | Response contains no stack, SQL, or dummy secret |
| Timeouts | Wait as long as the dependency takes | Race work against a timer and release the timer | Timeout rejects on time; concurrency gate refuses excess work |
| Regex and body | Pattern with nested quantifier; unbounded `JSON.parse` | Linear check, length cap, bounded parsed body | Crafted input stays fast and oversized input is rejected |
| Retries | Three immediate retries per caller, all failing together | Capped exponential backoff with jitter and a circuit breaker | Fewer dependency calls; circuit opens and isolates failure |

## 6. Topics

Depth lives in one file per topic. Each topic follows the problem, concept, vulnerable code, secure solution, and verification path.

1. [Error handling and boundaries](topics/01-error-handling-and-boundaries.md) — error classes, translation, stack exposure, fail-open vs. fail-closed, cleanup.
2. [Timeouts and connection limits](topics/02-timeouts-and-connection-limits.md) — HTTP and database timeouts, pools, slow clients, event-loop blocking.
3. [Bounded work and ReDoS](topics/03-bounded-work-and-redos.md) — request size, concurrency, catastrophic backtracking, linear alternatives.
4. [Resilience and retry storms](topics/04-resilience-and-retry-storms.md) — backoff with jitter, circuit breakers, backpressure, graceful degradation.

## 7. Labs

| Lab | Folder | Property under test |
|---|---|---|
| 1 — Error exposure | [examples/error-exposure/](examples/error-exposure/README.md) | No internals in client response; detail retained internally |
| 2 — Slow clients and timeouts | [examples/slow-clients-timeouts/](examples/slow-clients-timeouts/README.md) | Timeout fires; concurrent work is bounded |
| 3 — ReDoS and body limits | [examples/redos-and-body-limits/](examples/redos-and-body-limits/README.md) | Catastrophic pattern replaced; size limited |
| 4 — Retry storms | [examples/retry-storms/](examples/retry-storms/README.md) | Backoff + jitter reduce retry volume; circuit opens |

Run from the stage root after `npm install`: `npm test`.

## 8. Testing and verification

The vulnerable suites **demonstrate** a failure and pass while it exists. The secure suites **enforce** the mitigation and fail if it is removed. Timeouts and backoff use injected clock and sleep functions so tests are deterministic; the ReDoS lab uses a short crafted input and compares elapsed time against a linear alternative. [Lab 2's README](examples/slow-clients-timeouts/README.md) marks which checks prove behavior and which only inspect configuration.

Local tests prove behavior in one process. They cannot prove that a reverse proxy, a database server, or a distributed deployment behaves correctly. Those configurations are documented in the topics and references.

## 9. Common mistakes

- Returning stack traces or SQL errors to clients.
- Logging raw errors that contain tokens or personal data.
- Leaving timeouts and socket limits at framework defaults.
- Retrying immediately without jitter or an attempt cap.
- Treating availability as purely an operational concern.
- Failing open on authorization or validation errors.

## 10. Design exercise

[exercises/README.md](exercises/README.md) asks you to classify failure modes as fail-open or fail-closed and justify each choice. Reference answers with complete code, tests, verification results, and limitations are in `solutions/learning-path/14-reliability-and-availability/`.

## 11. References

See [references.md](references.md) for verified sources and [diagrams/README.md](diagrams/README.md) for indexed diagrams.

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 14](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-14--error-handling-reliability-and-availability-security)
- [Progress](../../docs/progress/progress.md)
- [Solutions](../../solutions/learning-path/14-reliability-and-availability/README.md)
