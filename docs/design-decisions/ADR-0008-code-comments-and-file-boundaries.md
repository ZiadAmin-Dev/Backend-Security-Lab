# ADR-0008: Conversational code comments and topic-driven file boundaries

**Status:** Accepted
**Date:** 2026-12-16

## Context

Implemented code was functionally correct but often sparse on reasoning. A future agent or learner reading a vulnerable or secure module could see *what* the code did without understanding *why* the line mattered or what an attacker would try. Some stages also placed several distinct curriculum topics into a single module, which made coverage hard to verify.

## Decision

- Every implemented code file — source, tests, and solutions — includes comments written as a colleague talking to the reader: address them as "you", ask the question the line answers, show the attacker's move, and react to it. Short, direct sentences with personality and occasional dry asides are preferred over a repeated template opener. Comments explain security intent, failure modes and attacker perspective; they stay tied to decisions and never narrate obvious syntax. A flat `// Set the user id.` fails this convention; `// The caller handed us this id. Trust it and anyone becomes anyone, so we throw it away and use the verified one.` passes.
- Code is split into focused files when a stage covers distinct topics. One file per stage is not a goal.
- Before a stage is called done, its curriculum section is checked topic by topic. Missing coverage is fixed by adding a file or a documented design decision, and the stage README links the files.

## Consequences

Code takes a little longer to write and review, but a reader can follow the reasoning without guessing and hears a person rather than a manual. More files per stage require navigation links and consistent naming. Stage 04 was the first stage updated to this convention; Stage 06 refined the voice requirement to demand directly conversational, varied comments with attacker perspective and reactions.

## Alternatives

Minimal comments keep files short but hide the security reasoning that this repository exists to teach. A single large file per stage is simpler to locate but blurs topic boundaries and makes roadmap coverage harder to prove.
