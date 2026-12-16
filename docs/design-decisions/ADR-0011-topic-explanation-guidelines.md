# ADR-0011: Topic explanation guidelines

**Status:** Accepted
**Date:** 2026-12-16

## Context

The first `topics/` notes in Stage 05 were checklists of security properties rather than explanations. A beginner could see what was wrong and what was fixed, but not why the concept exists or how an attacker would actually misuse it. A structure was needed that teaches, not just records.

## Decision

Every `topics/NN-topic.md` must follow five sections in order:

1. **The Problem** — a real-world problem and why the concept is needed.
2. **The Concept** — what it is, how it works, its essential components; unfamiliar terms explained first.
3. **Vulnerable Code** — a realistic insecure example, why it is vulnerable, and how it can be exploited.
4. **Secure Solution** — the corrected implementation, with the code explained rather than merely shown.
5. **Verification** — how to test the solution and the key takeaways.

Writing rules: simple clear English, standard security terms in English, practical Node.js/TypeScript examples, focused but never shallow. A beginner must finish with the problem, concept, vulnerability and fix understood.

## Consequences

Notes take more effort to write and are longer than the earlier checklists, but a learner can actually learn from them. The five-section shape makes coverage easy to review. Stage 05 is rewritten to this standard; earlier stages can be migrated later.

## Alternatives

Property checklists are quick to write but assume the reader already knows the theory. One enormous stage README would carry the theory but be hard to navigate and maintain.
