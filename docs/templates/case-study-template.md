# Case Study Template

Copy this file as `README.md` into one of the directories in `case-studies/`. Relative links are written for that **copied location** (`case-studies/<case-name>/README.md`). Case studies combine several stages. Completion criteria are in [Section 15 of the curriculum](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#15-completion-criteria).

---

# Case Study <NN>: <Name>

**Status:** Planned / In progress / Complete
**Stages involved:** <list of stages>
**Related lessons:** <links>

## 1. Overview

Describe the system in plain English: what it does, who uses it, and why it is interesting from a security point of view.

## 2. Scope and Assumptions

- In scope: ...
- Out of scope: ...
- Assumptions: ...
- Authorized testing boundary: local lab only.

## 3. Assets and Sensitive Data

| Asset | Why it matters | Classification |
|---|---|---|
| | | |

Apply data minimization: record only what the system actually needs.

## 4. Trust Boundaries and Data Flows

```mermaid
flowchart LR
    Client -->|untrusted input| API
    API -->|validated data| DB[(Database)]
    API -->|outbound request| External[Mocked external service]
```

Explain how to read the diagram and mark where trust changes.

## 5. Threat Model

Use STRIDE or another stated method. Keep threats tied to assets and boundaries.

| Threat | Entry point | Impact | Mitigation | Residual risk |
|---|---|---|---|---|
| | | | | |

## 6. Security Requirements

List testable requirements. Link each one to a lesson or standard where possible. Do not invent ASVS identifiers.

- <Requirement> — verification: <test or review evidence>

## 7. Design: Authentication and Authorization

Describe the identity model, authentication flow, authorization model, and where checks are enforced. Explain why middleware alone is or is not enough.

## 8. Implementation Notes

Summarize input validation, data handling, workflow controls, concurrency handling, logging, and configuration. Keep real implementations in small, separated modules.

## 9. Security Testing

| Test | What it proves | Result |
|---|---|---|
| | | |

State which tests were actually run.

## 10. Findings

Use the [vulnerability report template](../../docs/templates/vulnerability-report-template.md) for each finding.

## 11. Limitations and Residual Risk

No single control makes a system secure. Record what remains unaddressed and why.

## 12. Remediation and Retest

Describe each fix and the evidence that the same test now passes.

## Completion checklist

- [ ] Requirements and scope documented.
- [ ] Assets and sensitive data identified.
- [ ] Trust boundaries and data flows documented.
- [ ] Threat model complete enough for the scope.
- [ ] Security requirements listed.
- [ ] Authentication and authorization designed.
- [ ] Input, data, and workflow controls implemented.
- [ ] Important failure modes handled.
- [ ] Logging and monitoring requirements documented.
- [ ] Security tests present and run.
- [ ] Findings and limitations recorded.
- [ ] Remediations retested.
