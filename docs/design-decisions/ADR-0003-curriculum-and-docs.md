# ADR-0003: Curriculum as source of truth, documentation language, and baseline versions

**Status:** Accepted
**Date:** 2026-12-13

## Context

The task brief and the curriculum both state that the curriculum is the primary source of truth and that documentation must use simple English. Reference standards change over time, so the repository needs recorded baselines.

## Decision

- `docs/roadmap/Backend-Security-Lab-Curriculum.md` is the source of truth. Documentation describes or links to it; it does not replace or paraphrase whole sections unnecessarily.
- Repository documentation uses simple English and keeps standard security terminology in English.
- Baseline versions recorded from the curriculum are: OWASP Top 10:2025, OWASP ASVS 5.0.0 (stable as of 13 December 2026), OWASP WSTG 4.2 (5.0 in development), OWASP API Security Top 10:2023, and NIST SSDF 1.1 (NIST SP 800-218).
- Version-sensitive references are recorded in lessons and marked stable, draft, or in development.
- No ASVS identifier is invented; identifiers are copied from the chosen stable release.

## Consequences

Documentation stays searchable and consistent. A learner can trace claims to an official source and know which release a claim refers to. The cost is regular review of upstream standards; baselines must be updated deliberately through a documented change, never silently.

## Alternatives

Copying full curriculum text into every lesson would make navigation easier in isolation but would duplicate documentation and cause drift. Using the newest draft of every standard would add churn and unstable requirements.
