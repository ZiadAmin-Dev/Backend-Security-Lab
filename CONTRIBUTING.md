# Contributing

This repository grows one lesson at a time. The curriculum is the roadmap, and this document describes how to add to it safely and consistently.

## Before you start

1. Read the [curriculum](docs/roadmap/Backend-Security-Lab-Curriculum.md), especially Sections 4, 7, 8, 9, 11, 12, and 19.
2. Read the [learning method](docs/overview/learning-method.md) and [security lab rules](docs/overview/security-lab-rules.md).
3. Check [progress](docs/progress/progress.md) so you do not duplicate work.
4. Open an issue or discussion describing which stage and topic you will add.

## Adding a lesson

1. Work inside the correct directory in [`learning-path/`](learning-path/README.md).
2. Copy the [lesson template](docs/templates/lesson-template.md) and the [exercise template](docs/templates/exercise-template.md).
3. Write the explanation before the code. Follow the order in the template.
4. Add a clearly labeled `examples/vulnerable/` and `examples/secure/` pair when a code comparison is meaningful.
5. Add tests for both expected success and expected failure.
6. Include the lab warning block from the [security lab rules](docs/overview/security-lab-rules.md) in every vulnerable example.
7. Link to official, versioned references. Do not invent standards, identifiers, or tool capabilities.
8. Put complete exercise answers in [`solutions/`](solutions/README.md).
9. Update the stage README navigation and the [progress tracker](docs/progress/progress.md) only after the lesson is implemented and its tests have been run.

## Adding a case study

Use the [case-study template](docs/templates/case-study-template.md) and one of the seven planned directories in [`case-studies/`](case-studies/README.md). A case study should combine concepts from several stages and record assets, trust boundaries, threat model, security requirements, tests, findings, and limitations.

## Reporting a security finding

Use the [vulnerability report template](docs/templates/vulnerability-report-template.md). Reproduction steps must be limited to the authorized local lab. Never include real secrets or real target systems.

## Code conventions

- TypeScript strict mode, small self-contained examples, minimal dependencies.
- Clear separation between vulnerable and secure code.
- Tests close to the examples they verify.
- No real secrets or personal information.
- Explicit environment configuration.
- Comments sound like a colleague talking to you, not a manual: ask the question the line answers, show the attacker's move, react to it, and never narrate syntax. This applies to source, tests, and solutions.
- Split code into focused files when a stage has distinct topics; check the curriculum section topic by topic before calling the stage done.

## Finishing your work

After tests pass, update the documentation base (stage status, progress, solutions index, glossary, templates, and ADRs as needed), then stage, commit, and push your changes. Do not force-push and never discard unrelated local changes. If a remote is not configured yet, report that instead of claiming a push happened. This workflow is recorded in [ADR-0006](docs/design-decisions/ADR-0006-git-handoff.md).

## Pull request checklist

- [ ] The curriculum file was not changed without a documented, approved decision.
- [ ] Explanation, root cause, vulnerable code, secure code, and trade-offs are present.
- [ ] Tests were run locally and the result is stated honestly.
- [ ] Vulnerable examples bind to `127.0.0.1` and use fake data.
- [ ] Safety warning is present where needed.
- [ ] Relative links work.
- [ ] References are official, relevant, and versioned where appropriate.
- [ ] Progress was updated only for verified work.
- [ ] Repository-wide decisions were recorded as ADRs.
- [ ] Documentation and `AGENTS.md` are current, and the work was committed and pushed.

## Questions

Record unresolved design or curriculum questions in an issue. Do not silently guess.
