# Learning Method

This repository uses **guided learning**. A lesson explains the problem and the idea before it shows a complete implementation. The learner then sees a weak version, a safer version, tests, and the limits of the fix.

The full philosophy is in [Section 4 of the curriculum](../roadmap/Backend-Security-Lab-Curriculum.md#4-learning-philosophy).

## The guided sequence

Every practical topic follows these steps in order:

| # | Step | What happens |
|---:|---|---|
| 1 | Problem and motivation | A realistic requirement, failure, or security concern is introduced. |
| 2 | Learning objectives | The learner is told what they will be able to explain, implement, or test. |
| 3 | Prerequisites | Earlier lessons are linked instead of repeated. |
| 4 | Concept and fundamentals | Terms, security properties, and limits are explained from first principles. |
| 5 | Root cause | The coding, design, or configuration mistake is identified. Naming the vulnerability is not enough. |
| 6 | Small example | The smallest TypeScript snippet that makes the idea clear. |
| 7 | Vulnerable implementation | A deliberately weak version, clearly labeled and run locally only. |
| 8 | Secure implementation | A safer version with each important change explained. |
| 9 | Comparison and trade-offs | Alternatives, costs, limits, and incomplete fixes. |
| 10 | Security tests | Observable behavior is tested, including negative cases. |
| 11 | Design and code review | Trust boundaries, responsibilities, dependencies, and failure modes. |
| 12 | Exercises and recall | The learner finds, fixes, tests, and explains the issue. |
| 13 | Real-world context | Where the issue appears in production and what reviewers look for. |
| 14 | References | Official guidance linked, with versions or dates where relevant. |
| 15 | Knowledge check | Short questions about root cause, control choice, and limitations. |

The local [lesson template](../templates/lesson-template.md) turns this sequence into a file you can fill in.

## Vulnerable versus secure

This is a mandatory educational principle, not an optional extra.

- The **vulnerable** implementation demonstrates the root cause in a controlled local example.
- The **secure** implementation demonstrates the appropriate mitigation.
- Both must be kept in separate directories and clearly labeled.
- The lesson explains what is wrong, why it is wrong, how it can be demonstrated safely, why the fix works, what limitations remain, and how tests verify the fix.

For architectural or procedural topics that have no meaningful code comparison, use an **insecure design decision** versus a **secure design decision** instead of inventing artificial code. See [Section 8](../roadmap/Backend-Security-Lab-Curriculum.md#8-vulnerable-vs-secure-examples).

## Exercise levels

| Level | Purpose | Typical task |
|---|---|---|
| Beginner | Recognize the issue. | Find the unsafe line or the missing check. |
| Intermediate | Fix and verify. | Implement the secure version and add regression tests. |
| Challenge | Apply the idea in a less obvious situation. | Review a larger flow, find several weaknesses, and explain trade-offs. |

Use the [exercise template](../templates/exercise-template.md). State expected behavior and acceptance criteria, give progressive hints, and keep full answers in [`solutions/`](../../solutions/README.md).

## Worked solutions

A solution must **solve** the exercise, not restate the problem. Every solution contains:

1. The complete corrected code, not a fragment that the learner has to guess how to use.
2. Tests that prove the fix, including the negative cases the exercise asked about.
3. The actual verification result, stated honestly.
4. Limitations and residual risk.

A solution that only names the insecure line or lists findings is incomplete. This rule also applies to challenge exercises: produce a working fixed version and the tests that verify it.

## Completion

Reading is not completion. A topic is complete only when the learner can explain it, implement the secure alternative, run relevant tests, and review a similar implementation independently. The full checklists are in [Section 15](../roadmap/Backend-Security-Lab-Curriculum.md#15-completion-criteria), and completion is recorded in the [progress tracker](../progress/progress.md).

## Diagrams

Use a diagram only when it answers a clear question:

| Question | Preferred diagram |
|---|---|
| Where are the trust boundaries? | Data Flow Diagram or simple architecture flowchart |
| How does an authentication flow work? | Sequence diagram |
| How does a token or session change state? | State diagram |
| Which component owns a control? | Component or architecture diagram |
| How does an attack path cross the system? | Attack tree or annotated data-flow diagram |

Keep diagrams small, store them as Mermaid in Markdown, and explain how to read them. **When one diagram would be big or massive, split it into smaller diagrams, each answering a single question, and add a short index file that links them.** A reader should never have to decode a wall of boxes to understand one flow.

## Stage initialization workflow

This workflow is enforced by [AGENTS.md](../../AGENTS.md#11-stage-initialization-workflow). An agent must follow it before starting any stage.

1. **Read before teaching** — stage README, its `topics/` notes, matching curriculum section, objectives, prerequisites, relevant ADRs and glossary entries, required references, and any existing lessons, labs, examples, or tests.
2. **Analyze the stage** — scope, topics, dependencies, expected depth, practical deliverables, security properties, and prior knowledge. Fix missing or contradictory documentation before implementing.
3. **Research** — official documentation and specifications first. Separate root cause, vulnerable condition, exploitation scenario, impact, mitigation, and mitigation limits.
4. **Plan** — a concise plan naming lessons, labs, vulnerable and secure examples, tests, documentation updates, and completion criteria.
5. **Teach and implement** — follow the guided sequence in this document. Do not skip explanation to reach code faster.
6. **Review and verify** — objectives covered, tests run, lab isolation confirmed, gaps recorded, progress updated honestly.

The curriculum is the source of truth for the journey; the stage README is the source of truth for that stage. Templates define document structure. Never expand scope silently.

## Independent domains

Different topics use different example domains so the security idea stays clear: SQL injection uses user search; password security uses registration and login; BOLA uses order ownership; SSRF uses a URL preview service; race conditions use booking. Do not force unrelated lessons into one application.
