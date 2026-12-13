# Lesson Template

Copy this file as `README.md` into a topic directory under `learning-path/`. Keep the section order. Remove a section only when it genuinely does not apply, and say why.

Relative links in this template are written for the **copied location** (`learning-path/<stage>/<topic>/README.md`), not for the template's own location. The source for this structure is [Section 7 of the curriculum](../../../docs/roadmap/Backend-Security-Lab-Curriculum.md#7-standard-lesson-structure). For a stage that covers one topic, the stage `README.md` is the lesson and no nested topic directory is needed; Stages 00–02 use this simpler form.

## Expected folder layout

```text
<topic-name>/
├── README.md                 # this file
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

Do not create empty files just to fill the tree. Add files when there is real content for them.

---

# <Topic name>

**Stage:** <NN — stage title>
**Estimated time:** <e.g. 45–60 minutes>
**Status:** Draft / Review / Published

> **Warning: Intentionally Vulnerable Training Code**
>
> Include this block in the README of every vulnerable example. Run it only in the isolated local lab. Do not deploy it, expose it to the internet, use real credentials, or connect it to production systems.

## 1. Problem and Motivation

Describe a realistic feature, requirement, or failure. Explain what could go wrong and why a backend developer should care.

## 2. Learning Objectives

After this lesson, the learner can:

- Explain ...
- Implement ...
- Test ...

## 3. Prerequisites

- Relevant earlier lesson: `../../<stage>/<topic>/README.md` (replace with the real path when publishing)
- Concept knowledge: ...

Link to earlier lessons instead of repeating them.

## 4. Concept and Fundamentals

Explain the concept from first principles. Define the important terms, the security property at risk, and the limits of the control.

## 5. Root Cause

Identify the underlying coding, design, or configuration mistake. Do not stop at naming the vulnerability.

```mermaid
<!-- Use a small diagram only if it answers a clear question. -->
```

## 6. Small TypeScript Example

Show the smallest example that makes the idea clear.

```ts
// A few focused lines with a comment that explains security intent.
```

## 7. Vulnerable Implementation

Path: `examples/vulnerable/`

Explain the unsafe lines and the assumptions behind them.

```ts
// Clearly labeled intentionally vulnerable code.
```

## 8. Secure Implementation

Path: `examples/secure/`

Show the corrected version and explain why each important change reduces the risk.

```ts
// Safer implementation.
```

## 9. Comparison and Trade-Offs

| Aspect | Vulnerable version | Secure version |
|---|---|---|
| Behavior | | |
| Security property | | |
| Cost or complexity | | |
| Remaining limits | | |

Mention alternatives, incomplete fixes, and cases where the fix does not apply.

## 10. Security Testing

List the tests and what they prove:

- Expected success: ...
- Expected failure: ...
- Negative case: ...

Tests should verify observable outcomes rather than implementation details wherever possible. State how to run them and record the actual result.

## 11. Common Mistakes and False Assumptions

- Incomplete fix: ...
- Dangerous shortcut: ...
- Common misunderstanding: ...

## 12. Guided Implementation

Build a slightly larger example in small, explained steps. Avoid dumping a full application before the learner understands the decisions.

## 13. Exercises and Challenges

| Level | Task |
|---|---|
| Beginner | |
| Intermediate | |
| Challenge | |

Link the full exercise text and keep complete answers in [`solutions/`](../../../solutions/README.md).

## 14. Real-World Context

Explain where the issue appears in production systems and what a reviewer should look for in a real codebase.

## 15. References

- Official source URL — state what it supports and the version or date.
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/) — relevant sheet.

Use official sources. Do not invent identifiers or capabilities.

## 16. Knowledge Check

1. Why does the weakness occur?
2. Which control addresses the root cause?
3. What limitation remains after the fix?

## Completion

Before marking this lesson complete, confirm the [completion checklist](../../../docs/progress/progress.md) and the lesson Definition of Done in [Section 19](../../../docs/roadmap/Backend-Security-Lab-Curriculum.md#19-definition-of-done).
