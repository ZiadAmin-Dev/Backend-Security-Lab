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

The repository foundation is in place (structure, documentation, templates, and decision records), and **Stages 00–12 are implemented** with vulnerable/secure examples and Vitest tests. Stages 13–20 and the capstone are still planned. All 21 stage READMEs are now learning specifications based on the [coverage review](docs/overview/coverage-review.md) and the [stage specification template](docs/templates/stage-spec-template.md).

Installed dependencies are local per-stage and per-solution toolchains (TypeScript, Vitest, Node types, Zod from Stages 02 and 07, bcryptjs from Stage 04, and jose from Stage 05). Stage 06 adds no runtime dependency; its field allowlists are hand-written so Stage 07 could teach full runtime validation with Zod. Stages 08–12 likewise need no runtime dependency — browser, API, database, file and outbound-network decisions are modelled as pure functions. These toolchains are used to run and type-check the tests. The [progress tracker](docs/progress/progress.md) records Stages 00–12 as published with tests verified, and all other stages as planned. Nothing is marked complete without implementation and verification.

## Safety notice

> **Warning: Intentionally Vulnerable Training Code**
>
> Future examples in this repository will contain deliberate security weaknesses. Run them only in an isolated local lab. Do not deploy them, expose them to a public network, use real credentials, or connect them to production systems. Vulnerable servers must bind to `127.0.0.1`.

Read the full [security lab rules](docs/overview/security-lab-rules.md) before running any example.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and the [lesson template](docs/templates/lesson-template.md). AI agents and automated tools should read [AGENTS.md](AGENTS.md) first.

## License

See [LICENSE](LICENSE). The license choice is a recorded decision that should be confirmed by the repository owner.
