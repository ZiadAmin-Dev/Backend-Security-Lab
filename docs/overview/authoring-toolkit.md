# Authoring Toolkit

This document records the toolchain, reference sources, and conventions used when writing lessons. It supports the [learning method](learning-method.md) and keeps examples consistent without turning tooling into the subject of the course.

## Core development stack

| Technology | Role | Notes |
|---|---|---|
| TypeScript | Main implementation language | Strict mode required. |
| Node.js | Runtime | Follow current supported LTS guidance where practical. |
| Express or Fastify | HTTP framework | Choose one per example; label framework-specific behavior. |
| PostgreSQL | Primary relational database | Use for SQL and data-security examples. |
| Vitest | Test runner | Unit and integration examples. |
| Zod | Runtime schema validation | Use at untrusted data boundaries where suitable. |
| Supertest or equivalent | HTTP integration testing | Use when testing a local HTTP server is useful. |

Tooling principles come from [Section 11](../roadmap/Backend-Security-Lab-Curriculum.md#11-technical-stack-and-tools):

- Start with the minimum dependencies needed for the lesson.
- Add a security tool only when the learner understands the question it answers.
- Explain what each tool can and cannot detect.
- A clean scan is not proof of security.
- Pin or lock dependency versions for reproducibility.
- Keep vulnerable examples separate from production-oriented configurations.

## Current tooling state

There is still no root `package.json` and no shared root install. Instead, each implemented stage owns its own `package.json` and `package-lock.json` with only the dependencies that stage needs. Stages 00 and 01 use TypeScript, Vitest, and Node types; Stage 02 adds Zod 4.6.7; Stage 04 adds bcryptjs 3.0.3; Stage 05 adds jose 6.3.1. Stage 06 adds no runtime dependency: its field allowlists are deliberately hand-written so Stage 07 could teach schema validation. Stage 07 adds Zod 4.6.7 for strict boundary schemas. Stage 08 adds no runtime dependency: browser decisions are modelled as pure functions so no real browser is needed. Stage 09 follows the same pattern for API decisions — no server, database, gateway or provider is contacted. Stage 10 models PostgreSQL decisions as pure functions; only the AES-GCM encryption test performs real cryptography with a random in-memory lab key. Stage 11 models upload, archive and delivery decisions with synthetic byte arrays — no real files or engines. Stage 12 models outbound-network decisions with synthetic URLs, DNS answers and headers — no sockets, resolvers, proxies or metadata endpoints. Solutions 02, 04 and 07 have their own pinned packages because a different runtime dependency version was otherwise resolved from a surrounding directory.

`npm audit` in Stage 06 reports advisories in the dev-only Vitest 3.2.7 toolchain (`@vitest/mocker`, `tinypool`) whose fix is a major upgrade to Vitest 5. That upgrade is deferred as a repository-wide toolchain decision; the advisories affect the local test runner, not the lab examples. The stage records this honestly in its [references](../../learning-path/06-authorization/references.md).

This package-per-stage choice is recorded in [ADR-0005](../design-decisions/ADR-0005-stage-packages.md). A root toolchain, if added later, would be a separate repository-wide decision and must be recorded as an ADR in [design decisions](../design-decisions/README.md).

## Finishing a task

A task is not finished when the code works. Before handing it back, an agent must:

1. Update the documentation base so it matches the work: stage READMEs, progress, solutions index, glossary, templates, and any affected ADRs.
2. Update `AGENTS.md` whenever the rules or the workflow changed. Never leave a new rule in only one place.
3. Verify internal links and report test results honestly.
4. Stage, commit, and push the finished work with `git add`, `git commit`, and `git push`. Do not force-push, and do not discard unrelated changes.

The commit and push step is recorded as [ADR-0006](../design-decisions/ADR-0006-git-handoff.md).

## Security testing tools to learn later

| Tool | Primary use |
|---|---|
| Burp Suite Community Edition | Inspect and modify authorized local HTTP traffic. |
| OWASP ZAP | DAST and local web application assessment. |
| Postman | API requests and repeatable collections. |
| `curl` | Direct HTTP inspection and request reproduction. |
| Semgrep | Static pattern-based code analysis. |
| CodeQL | Semantic code analysis where supported. |
| Gitleaks | Secret scanning. |
| `npm audit` | npm vulnerability advisories. |
| OSV-Scanner | Known vulnerability scanning for dependencies. |

Optional infrastructure tools: Docker for isolated services, Redis for cache and rate-limit examples, a local message broker for queue lessons, GitHub Actions for CI checks, and a local reverse proxy for deployment lessons.

## Primary reference sources

Use these sources directly. Link the page that supports the specific claim instead of adding a large generic bibliography. The full list is in [Section 13](../roadmap/Backend-Security-Lab-Curriculum.md#13-reference-standards-and-learning-sources).

| Source | Use | Baseline recorded in the curriculum |
|---|---|---|
| OWASP Top 10 | High-level web risk map | 2025 edition |
| OWASP ASVS | Testable security requirements | 5.0.0 (stable as of 13 Dec 2026) |
| OWASP API Security Top 10 | API-specific risk map | 2023 edition |
| OWASP WSTG | Testing methodology and scenarios | 4.2 stable; 5.0 in development |
| OWASP Cheat Sheet Series | Focused implementation guidance | Version per cheat sheet |
| Node.js Security Best Practices | Runtime and dependency risks | Official guide |
| NIST SSDF | Secure development process | SSDF 1.1, NIST SP 800-218 |
| PortSwigger Web Security Academy | Supplemental practice | Academy lab environment only |
| TypeScript documentation | Language and compiler behavior | Handbook and TSConfig reference |

## Reference quality rules

- Prefer official documentation.
- Do not fabricate references, requirements, or tool capabilities.
- Record the version or publication date for guidance that changes over time.
- Mark draft, development, and stable releases accurately.
- Do not silently update the curriculum baseline when a standard changes; document the change.
- Do not invent ASVS identifiers. Copy them from the selected stable release.

## Folder conventions

Every stage README follows the [stage specification template](../templates/stage-spec-template.md) and the [stage initialization workflow](learning-method.md#stage-initialization-workflow). A practical topic inside a stage follows the structure in [Section 7](../roadmap/Backend-Security-Lab-Curriculum.md#7-standard-lesson-structure):

```text
<topic-name>/
├── README.md
├── examples/
│   ├── vulnerable/
│   │   ├── src/
│   │   └── tests/
│   └── secure/
│       ├── src/
│       └── tests/
├── exercises/
│   └── README.md
├── diagrams/
└── references.md
```

Use the templates in [`docs/templates/`](../templates/lesson-template.md), keep examples independent, and store complete answers in [`solutions/`](../../solutions/README.md).

## Code comments and file boundaries

Every implemented code file — source, tests, and solutions — uses **comments that teach**. They must sound like a colleague leaning over your shoulder, not a reference manual: address the reader as "you", ask the question the line answers, show the attacker's move and react to it. Short, direct sentences with a bit of personality beat a formal description; vary the rhythm instead of repeating a template opener. Never narrate syntax. Say what breaks if the line changes or what the attacker tries. Keep each comment pinned to a decision and stop before it becomes a wall of text.

- Too flat: `// Set the user id.`
- Alive: `// The caller handed us this id. Trust it and anyone becomes anyone, so we throw it away and use the verified one.`

File boundaries follow topics. Do not put a whole stage into one file when several curriculum topics deserve separate, focused modules. Before calling a stage done, walk its curriculum section topic by topic, confirm each topic is exercised by code or a documented design decision, and add a file where coverage is missing. Link the files from the stage README so a future agent can find them.

## Stage documentation layers

Stage documentation has two layers so a reader can get the big picture first and depth only where needed.

- **Stage README** — the map and shared theory. Keep it bounded (roughly 150–250 lines). It explains why both a vulnerable and a secure version exist, presents the stage-level comparison table, gives the common mental model and security property at risk, and links every topic note, code file, diagram, test and exercise.
- **`topics/NN-topic.md`** — one focused note per subtopic. Explain it as if the learner has never met the topic before, using five sections in order: **The Problem** (a real-world problem), **The Concept** (what it is, how it works, essential components), **Vulnerable Code** (a realistic insecure example, why it fails, how it is exploited), **Secure Solution** (the corrected code, explained line by line where it matters), and **Verification** (how to test it, plus key takeaways). Use simple English, explain unfamiliar terms before using them, prefer Node.js/TypeScript backend examples, and stay focused but never shallow. Link the code, focused diagram and tests from the note.

Do not repeat the full theory in `examples/secure/README.md` or `examples/vulnerable/README.md`; those are short code indexes. This is the documentation equivalent of ADR-0008 (topic-driven file boundaries) and ADR-0009 (split large diagrams).

## Documentation language

Use simple English. Define acronyms on first use, keep standard security terms in English, and explain unfamiliar terms in plain English before repeating them. Short, focused documents are preferred over long files.
