# Stage 18 — Security Testing and Vulnerability Assessment

**Status:** Planned — no lessons are implemented yet.

## 1. Stage Overview

This stage teaches a repeatable, authorized process for finding weaknesses and verifying fixes. It matters because a finding without evidence or retest is an opinion. The stage relates to code review, automated analysis, local dynamic testing, vulnerability reports, and regression tests. After completing it, the learner can run a scoped assessment of a local application and produce actionable findings.

## 2. Prerequisites

- Earlier stages 00–17 provide the security concepts being tested.
- [Stage 03](../03-threat-modeling/README.md) — requirements and acceptance criteria.
- Familiarity with Vitest and local HTTP testing clients.

## 3. Learning Objectives

- Define scope, rules of engagement, and authorization before testing.
- Compare SAST, DAST, SCA, IAST concepts, manual review, fuzzing, and property-based testing.
- Explain what each tool can and cannot detect; never treat a clean scan as proof.
- Test authentication, authorization, sessions, input validation, SQL injection, SSRF, upload, rate limits, business logic, concurrency, configuration, and regressions.
- Write findings with title, location, preconditions, impact, safe reproduction, evidence, root cause, remediation, verification, and references.
- Prioritize by risk and retest the same steps after remediation.
- Produce a final report that distinguishes verified behavior from assumptions.

## 4. Topics and Subtopics

**Method.** Scope definition, rules of engagement, test planning, evidence collection, risk and severity assessment, remediation verification, and retesting. Testing only authorized local systems is mandatory.

**Testing types.** SAST finds patterns in code; DAST observes a running application; SCA checks dependencies; IAST combines runtime and code context; manual review finds business-logic and design flaws; fuzz and property-based tests explore unexpected inputs; negative tests prove denial behavior; regression tests keep fixes in place.

**Tools and reporting.** Burp Suite Community, OWASP ZAP, Postman, `curl`, Semgrep, CodeQL, Gitleaks, `npm audit`, and OSV-Scanner are tools to learn, not goals. WSTG v4.2 provides test scenarios. Reports must be reproducible safely and include root cause, not only symptoms.

## 5. Practical Backend Context

Use one local application from an earlier stage with deliberately vulnerable and secure variants. Bind to `127.0.0.1` and use synthetic data. Never scan or attack external targets.

## 6. Practical Labs and Implementation Plan

- **Lab 1 — Scoped assessment:** define scope and rules, then review the local code manually.
- **Lab 2 — Automated checks:** run SAST, SCA, and secret scanning on the local project and interpret findings.
- **Lab 3 — Dynamic and API testing:** reproduce a finding with `curl`/ZAP-style requests against the local server.
- **Lab 4 — Report and retest:** write a finding, implement the fix in the secure variant, and rerun identical steps.
- **Design exercise:** build a reusable security test checklist tied to WSTG categories.

## 7. Testing and Verification

Verify that each finding has evidence, root cause, and a retest result. Confirm negative tests fail against the vulnerable variant and pass against the secure one. State that automated tools do not prove the absence of vulnerabilities.

## 8. Common Mistakes and Misconceptions

- Testing without written scope or authorization.
- Reporting a scan output as a confirmed finding.
- Treating severity labels as risk without context.
- Fixing symptoms without root cause.
- Skipping retest after remediation.
- Publishing secrets or personal data in evidence.

## 9. References

- [OWASP WSTG v4.2](https://wstg.owasp.org/v4.2/) — testing methodology and scenarios.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — verification requirements.
- [PortSwigger Web Security Academy](https://portswigger.net/web-security) — supplemental labs only.

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 18](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-18--security-testing-and-vulnerability-assessment)
- [Progress](../../docs/progress/progress.md)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
