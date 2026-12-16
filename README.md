# Backend Security Lab — TypeScript Edition

A structured, hands-on learning repository for backend developers who want to build, test, and review secure backend systems with TypeScript and Node.js.

This repository is a **learning lab**, not a set of copy-paste tutorials and not a penetration-testing guide for real targets. Every practical topic aims to explain a security problem, show a deliberately vulnerable implementation, show a secure implementation, and prove the difference with tests.

## Start here

- [Curriculum (source of truth)](docs/roadmap/Backend-Security-Lab-Curriculum.md)
- [Learning method](docs/overview/learning-method.md)
- [Security lab rules](docs/overview/security-lab-rules.md)
- [Authoring toolkit and references](docs/overview/authoring-toolkit.md)
- [Learning path index](learning-path/README.md)
- [Progress tracker](docs/progress/progress.md)

## Studying this lab with AI

You can use an AI assistant as a study partner for this repository. The repository is public, so an assistant can read it without any special permission. The useful part is not asking it for answers — it is asking it to make you explain the reasoning.

### Connect your AI to the repository

Pick the option that fits your tools:

1. **Open a local clone in a coding agent.** Open the repository folder in OpenCode, Claude Code, Cursor, or a similar agent. This is the easiest option: the agent can read files, run `npm test`, and check types. Tell it to read [AGENTS.md](AGENTS.md) first so it follows this repository's rules.
2. **Use a GitHub integration or MCP server.** Connect the assistant to your GitHub account with **read-only** access. It can then open stages, issues, pull requests, and file history directly. Revoke the token when you are done, and never paste a token into a chat or commit it.
3. **Share files manually.** If your assistant has no GitHub access, paste a specific file or a raw GitHub URL into the chat. Link to a **specific commit** so the assistant reads the same version you see; the default branch changes as stages are added.

Working from a local clone is usually best for study because the assistant can verify claims by running the tests.

### Tips that make AI actually useful here

- **Ask for understanding before code.** "Explain the problem and the invariant first; do not show the fix yet."
- **Ask what a test proves, not whether the code is secure.** A passing suite is not proof of security. Good question: "Which invariant would break if this line changed, and which case is not covered?"
- **Trace one request end to end.** Ask the assistant to follow a single request through `vulnerable/` and `secure/` and name the exact line where the behavior changes.
- **Make it quiz you.** "Give me three fail-open/fail-closed scenarios and wait for my answers before explaining." Reasoning you produce yourself sticks better than a summary you read.
- **Use the repo's own rules as context.** Point it at [learning-method.md](docs/overview/learning-method.md), [security-lab-rules.md](docs/overview/security-lab-rules.md), and the stage `references.md`. That keeps answers aligned with the curriculum instead of generic security advice.
- **Ask for limitations and trade-offs.** Every stage has a "Limits" note. Ask "what does this local test *not* prove?" — that is often the most important answer.
- **Ask for a failing test before a fix.** For exercises, request a test that would fail on the vulnerable version, then try the implementation yourself.
- **Work in a branch and review the diff.** If the assistant edits files, inspect the changes before committing. This is a public repository: anything you push is visible, so keep credentials and personal data out of commits and prompts.

### Example prompts

- "Read `docs/overview/learning-method.md` and `learning-path/13-business-logic-security/README.md`. Give me a 10-minute study plan for Stage 13. Do not write code."
- "In `learning-path/14-reliability-and-availability/examples/race-condition`, explain the check-then-act window in the vulnerable version and why `tryReserve()` closes it. Then give me one edge case the tests do not cover."
- "Quiz me on error translation: five questions, one at a time, and wait for my answer."
- "Run the tests in `learning-path/13-business-logic-security`, then tell me exactly what they prove and what they cannot prove."

### Keep the lab boundary

AI can be confidently wrong. Verify important claims against the official sources in each stage's `references.md`, and run the tests and type checks yourself. Keep demonstrations local on `127.0.0.1` with synthetic data, never ask the assistant to test systems you do not own, and never place real secrets in a prompt, an issue, or a commit. See [security lab rules](docs/overview/security-lab-rules.md) for the full boundary.

## What this repository is

- A guided curriculum of **21 stages** (Stage 00 through Stage 20).
- Independent, small TypeScript examples with **vulnerable** and **secure** versions kept separate.
- Security tests that verify observable behavior, not implementation details.
- Case studies that combine concepts from several stages.
- A reference library of short checklists and comparison tables.

## What this repository is not

- Not a TypeScript syntax course or a framework-only tutorial.
- Not one large application that every lesson must fit into.
- Not a collection of exploit payloads without explanation.
- Not permission to test systems you do not own or have explicit authorization to assess.
- Not a guarantee that any application is secure.

See the [curriculum identity section](docs/roadmap/Backend-Security-Lab-Curriculum.md#1-project-identity) for the full description.

## Repository map

| Path | Purpose |
|---|---|
| `docs/roadmap/` | The curriculum. This is the primary source of truth. |
| `docs/overview/` | How to learn, lab safety, and authoring decisions. |
| `docs/templates/` | Templates for lessons, exercises, case studies, and findings. |
| `docs/progress/` | Completion tracking. Only completed and verified topics are checked. |
| `docs/glossary/` | Plain-English definitions of standard security terms. |
| `docs/design-decisions/` | Architecture Decision Records (ADRs) for repository-wide decisions. |
| `learning-path/` | The 21 ordered stages and their lessons. |
| `case-studies/` | Seven integrated systems that combine multiple stages. |
| `reference/` | Short, reusable checklists and quick references. |
| `solutions/` | Reference solutions for exercises and case studies. |

## Current status

The repository foundation is in place (structure, documentation, templates, and decision records), and **Stages 00–14 are implemented** with vulnerable/secure examples and Vitest tests. Stages 15–20 and the capstone are still planned. All 21 stage READMEs are now learning specifications based on the [coverage review](docs/overview/coverage-review.md) and the [stage specification template](docs/templates/stage-spec-template.md).

Installed dependencies are local per-stage and per-solution toolchains (TypeScript, Vitest, Node types, Zod from Stages 02 and 07, bcryptjs from Stage 04, and jose from Stage 05). Stage 06 adds no runtime dependency; its field allowlists are hand-written so Stage 07 could teach full runtime validation with Zod. Stages 08–14 likewise need no runtime dependency — browser, API, database, file, outbound-network, business-logic, error-handling and availability decisions are modelled as pure functions. These toolchains are used to run and type-check the tests. The [progress tracker](docs/progress/progress.md) records Stages 00–14 as published with tests verified, and all other stages as planned. Nothing is marked complete without implementation and verification.

## Safety notice

> **Warning: Intentionally Vulnerable Training Code**
>
> The `vulnerable/` folders in this repository contain deliberate security weaknesses. Run them only in an isolated local lab. Do not deploy them, expose them to a public network, use real credentials, or connect them to production systems. Vulnerable servers must bind to `127.0.0.1`.

Read the full [security lab rules](docs/overview/security-lab-rules.md) before running any example.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and the [lesson template](docs/templates/lesson-template.md). AI agents and automated tools should read [AGENTS.md](AGENTS.md) first.

## License

See [LICENSE](LICENSE). The license choice is a recorded decision that should be confirmed by the repository owner.
