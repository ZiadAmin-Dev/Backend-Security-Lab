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

Keep diagrams small, store them as Mermaid in Markdown, and explain how to read them.

## Independent domains

Different topics use different example domains so the security idea stays clear: SQL injection uses user search; password security uses registration and login; BOLA uses order ownership; SSRF uses a URL preview service; race conditions use booking. Do not force unrelated lessons into one application.
