# ADR-0009: Split large diagrams into focused ones

**Status:** Accepted
**Date:** 2026-12-16

## Context

A single diagram covering an entire stage tends to become a wall of boxes and arrows. It answers several questions at once, which makes it hard to read, hard to update, and easy to misread. Stage 04 now has six secure modules (registration/login, session, verification, recovery, MFA, monitoring); one combined diagram would have been massive.

## Decision

- Use a diagram only when it answers a clear question.
- If a diagram would be big or massive, split it into smaller diagrams, each answering one question.
- Add a short index file that links the smaller diagrams and says what each one shows.
- Keep diagrams as Mermaid in Markdown with a short "how to read it" note.

## Consequences

Readers can open only the flow they need. Diagrams stay reviewable in pull requests and stay aligned with the code they describe. The cost is a few more files and the need to keep the index current when modules change.

## Alternatives

One large "everything" diagram is compact in file count but costly in comprehension and maintenance. No diagrams at all leaves relationships implicit.
