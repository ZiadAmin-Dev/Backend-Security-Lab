# Design Decisions

Architecture Decision Records (ADRs) capture choices that affect several modules. The curriculum asks for them in [Section 18](../roadmap/Backend-Security-Lab-Curriculum.md#18-documentation-and-maintenance-rules).

Write a new ADR when a decision changes the toolchain, example isolation, lesson conventions, safety execution, or documentation language. Keep an ADR short: context, decision, consequences, and alternatives. Do not use an ADR to change the curriculum.

## Records

| ADR | Decision | Status |
|---|---|---|
| [ADR-0001](ADR-0001-toolchain.md) | TypeScript strict mode and baseline toolchain | Accepted; package placement refined by ADR-0005 |
| [ADR-0002](ADR-0002-example-isolation.md) | Independent examples and vulnerable/secure separation | Accepted |
| [ADR-0003](ADR-0003-curriculum-and-docs.md) | Curriculum as source of truth, documentation language, and baseline versions | Accepted |
| [ADR-0004](ADR-0004-curriculum-filename.md) | Curriculum filename discrepancy | Open decision |
| [ADR-0005](ADR-0005-stage-packages.md) | Toolchains are pinned per stage, not at the repository root | Accepted |
| [ADR-0006](ADR-0006-git-handoff.md) | Finish each task with documentation sync and a git commit/push | Accepted |
| [ADR-0007](ADR-0007-curriculum-upgrade.md) | Comprehensive curriculum and stage-specification upgrade | Accepted |
| [ADR-0008](ADR-0008-code-comments-and-file-boundaries.md) | Conversational code comments and topic-driven file boundaries | Accepted |
| [ADR-0009](ADR-0009-split-large-diagrams.md) | Split large diagrams into focused ones | Accepted |
| [ADR-0010](ADR-0010-two-layer-stage-documentation.md) | Two-layer stage documentation: README map plus topic notes | Accepted |
| [ADR-0011](ADR-0011-topic-explanation-guidelines.md) | Five-part topic explanation guidelines | Accepted |

## Template

```markdown
# ADR-000N: <Title>

**Status:** Proposed / Accepted / Superseded
**Date:** YYYY-MM-DD

## Context
What decision needs to be made and why.

## Decision
What was decided, in one or two clear statements.

## Consequences
What becomes easier, what becomes harder, and what must be tracked.

## Alternatives
What else was considered and why it was not chosen.
```
