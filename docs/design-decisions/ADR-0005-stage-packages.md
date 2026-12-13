# ADR-0005: Toolchains are pinned per stage

**Status:** Accepted
**Date:** 2026-12-13

## Context

ADR-0001 rejected a root package and asked each example to declare only what it needs. As stages were implemented, the vulnerable and secure examples inside a stage share the same toolchain and test runner. Creating a separate package for each of the two example directories would duplicate configuration without improving isolation, because the examples are already separated by directory and by their own source and test folders.

A second problem appeared in solutions: a solution that imported Zod without a local package resolved a different Zod version (4.4.3) from a surrounding directory, while the lesson used 4.6.7. Strict-key behavior differed, so a test result could not be trusted. Version resolution must be local and explicit.

## Decision

- Each implemented stage owns one `package.json` and `package-lock.json` with its dev toolchain and any lesson runtime dependency.
- Both `examples/vulnerable/` and `examples/secure/` use that stage package. Their code and tests remain in separate directories.
- There is no root package and no shared root install.
- A solution reuses its stage's toolchain when it needs no extra dependency. If it needs a dependency — as Stage 02 needs Zod — it owns a pinned package of its own.
- Every package that can be run has a `package-lock.json`.

## Consequences

A learner can work on one stage with one install, and versions are reproducible. The cost is small repeated configuration between stages and the need to keep each stage's lockfile current. Solution packages must be checked for version alignment with their lesson whenever a dependency changes.

## Alternatives

One package per example would be clearer in name only and would triple configuration for no security benefit. A root workspace would reduce repetition but would recreate the single-application structure the curriculum warns against, and would make accidental shared state more likely.
