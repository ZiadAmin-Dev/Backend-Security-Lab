# ADR-0001: TypeScript strict mode and baseline toolchain

**Status:** Accepted for the foundation stage
**Date:** 2026-12-13

## Context

The curriculum (Section 11) names the core technologies: TypeScript in strict mode, Node.js, Express or Fastify where an HTTP framework is useful, PostgreSQL for database examples, Vitest for tests, Zod for runtime validation, and Supertest or equivalent for HTTP integration tests. The foundation stage must record these choices without forcing every example into a shared project.

## Decision

- Use TypeScript with strict mode for practical examples.
- Use Node.js as the runtime and follow current supported LTS guidance where practical.
- Choose Express or Fastify per example, and label framework-specific behavior.
- Use PostgreSQL for SQL and data-security examples.
- Use Vitest for tests and Zod for runtime validation at untrusted data boundaries.
- Do not create a root `package.json` or install shared dependencies during repository initialization. Implemented stages declare only the dependencies they need in their own package; see [ADR-0005](ADR-0005-stage-packages.md) for the refined placement decision.

## Consequences

Examples stay small, independent, and easy to read. A learner does not need a large root install to study one topic. The cost is repeated configuration across stages, and version pinning is handled per stage package. Tool versions are recorded in each stage's lockfile so results stay reproducible.

## Alternatives

A single root workspace would reduce repeated configuration but would create the "one large application" the curriculum warns against. A framework-specific course would simplify examples but would harm transfer of concepts to other backend stacks.
