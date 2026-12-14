# ADR-0007: Comprehensive curriculum and stage-specification upgrade

**Status:** Accepted
**Date:** 2026-12-14

## Context

The upgrade task asked for a serious security coverage review against authoritative standards, improved learning documentation for every stage, a consistent stage initialization workflow, and an AGENTS.md that enforces documentation-first work. The repository already had a working 21-stage structure and implemented lessons for Stages 00–03. Replacing the structure would discard useful work.

Research was read directly from official sources because the web-search skill CLI was unavailable and built-in web search returned HTTP 402. Sources and observations are recorded in `docs/overview/coverage-review.md`.

## Decision

- Keep the 21-stage structure. No stage is added, split, merged, or renamed: no reviewed topic justified the disruption.
- Expand topic placement inside the existing stages instead: Redis/cache depth in Stage 19 with browser cache concepts in Stage 01; PostgreSQL depth in Stage 10; full credential/token lifecycle in Stages 04–05; authorization depth in Stage 06; distributed security depth in Stage 19.
- Make every stage README a learning specification with nine sections defined in `docs/templates/stage-spec-template.md`.
- Add a Stage Initialization Workflow and Documentation-First Rule to `AGENTS.md` and mirror the workflow in `docs/overview/learning-method.md`.
- Add versioned references to the curriculum for standards that became relevant during the review.
- This is a documentation task only: no lessons, applications, tests, or dependencies are added by this decision.

## Consequences

Future agents have a concrete contract for each stage and cannot begin implementation from a directory name alone. The cost is longer stage READMEs and the need to keep them aligned with the curriculum, progress, and ADRs when work changes.

## Alternatives

Adding stages for each deep topic would fragment the progression and duplicate prerequisites. Treating OWASP Top 10 as the whole syllabus would omit database, cache, distributed, and operational topics that matter to backend engineers.
