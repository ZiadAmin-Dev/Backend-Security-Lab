# ADR-0010: Two-layer stage documentation

**Status:** Accepted
**Date:** 2026-12-16

## Context

A stage README was being asked to do two jobs at once: be the entry point and map for a stage, and carry the full explanation of every secure/insecure pair. With seven subtopics in Stage 05, that pushes one file toward several hundred lines and makes the comparison hard to find. The same tension had already been resolved for code (ADR-0008) and diagrams (ADR-0009) by splitting focused artefacts and adding an index.

## Decision

- The stage README is the **map and shared theory**: why vulnerable and secure versions both exist, the stage-level comparison, the common mental model, and links to every artefact. Target 150–250 lines.
- Each subtopic gets one focused note at `topics/NN-topic.md` in the stage folder. Target 80–150 lines. It explains the vulnerable decision, secure decision, root cause, trust boundary, attacker capability, mitigation, trade-offs/limits, and the authoritative source.
- `examples/secure/README.md` and `examples/vulnerable/README.md` remain short code indexes; theory is not duplicated there.
- Stage 05 is the first implementation. Stages 00–04 are not rewritten by this decision.

## Consequences

Readers can orient quickly and then choose depth. Maintenance is easier because each theory change lives in one note. The cost is more files and the need to keep the README links current when a topic is added.

## Alternatives

One large README is simpler to locate but becomes a wall of text. Only topic notes with a minimal stage README loses the stage-level comparison that explains why both versions exist.
