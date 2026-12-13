# ADR-0006: Finish each task with documentation sync and a git handoff

**Status:** Accepted
**Date:** 2026-12-14

## Context

Earlier guidance said not to create commits unless explicitly requested. That conflicts with the need for a reliable long-term learning repository: finished work with stale documentation and no committed state is easy to lose or misplace. The user directed that an agent finishing work must update the documentation base and then add, commit, and push the result.

## Decision

- A task is not finished until the documentation base and `AGENTS.md` match the work.
- After verification, stage the changes with `git add`, create a clear `git commit`, and run `git push` when a remote is configured.
- Never force-push. Never overwrite or discard unrelated user changes. If a push cannot happen, report the failure honestly rather than claiming success.
- Keep each commit focused on the requested task.
- This rule is written in `AGENTS.md`, `docs/overview/authoring-toolkit.md`, `CONTRIBUTING.md`, and the pre-stage audit checklist in `docs/progress/progress.md`.

## Consequences

Finished work has a documented, recoverable state. The cost is a short documentation and git step at the end of every task. Agents must check status before staging so unrelated local changes are not swept into a commit.

## Alternatives

Committing only when asked keeps history clean but allows finished work to remain untracked and documentation to drift. Auto-committing everything in the working tree is faster but risks including unrelated user changes.
