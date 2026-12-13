# ADR-0002: Independent examples and vulnerable/secure separation

**Status:** Accepted
**Date:** 2026-12-13

## Context

The curriculum requires independent example domains, a clear vulnerable-versus-secure comparison, and strict lab isolation (Sections 4, 8, 10, and 12). The repository must not become one root application containing unrelated vulnerabilities.

## Decision

- Each practical topic keeps `examples/vulnerable/` and `examples/secure/` as separate directories, each with its own `src/` and `tests/`.
- Different topics may use different domains that make the security idea clearest.
- Every vulnerable server binds to `127.0.0.1` only and uses fake data and dummy credentials.
- Vulnerable examples include the warning block from the [security lab rules](../overview/security-lab-rules.md).
- Tests live next to the examples they verify and cover expected success and expected failure.
- Full exercise solutions live in `solutions/`, separate from the exercise statement.

## Consequences

Learners can study one idea at a time and can compare weak and safer code side by side. The separation makes accidental deployment of a vulnerable example less likely. The cost is duplicated setup between examples and extra care to keep both versions in sync when a lesson changes.

## Alternatives

A shared application with feature flags would be faster to build but would couple unrelated lessons, blur trust boundaries, and increase the chance that vulnerable code is reused outside the lab.
