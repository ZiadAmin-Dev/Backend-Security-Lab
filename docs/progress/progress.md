# Progress

Progress is recorded only after a topic is explained, implemented, tested, and reviewed. Opening a lesson or reading it does not count. The full criteria are in [Section 15 of the curriculum](../roadmap/Backend-Security-Lab-Curriculum.md#15-completion-criteria).

**Current state:** the foundation is complete; Stages 00–14 are implemented with verified tests and published solutions. Stages 15–20 and all seven case studies remain planned. **Published** means the lesson was implemented, tests were run, and a technical review was done; it does not mean a learner has completed the topic.

**Documentation upgrade:** every stage README has been upgraded to a learning specification with the nine sections defined in the [stage specification template](../templates/stage-spec-template.md). The standards review and placement decisions are in [coverage-review.md](../overview/coverage-review.md), and the structural decision is in [ADR-0007](../design-decisions/ADR-0007-curriculum-upgrade.md). This documentation work does not change the implementation status in the table below.

## Status meanings

| Status | Meaning |
|---|---|
| Planned | Directory and navigation exist; no lesson implemented. |
| Draft | Lesson text is being written. |
| Review | Lesson exists and is being checked. |
| Published | Lesson implemented, tests run, and technical review done; learner completion is not yet recorded. |
| Complete | Explanation, implementation, tests, exercises, and independent learner review are all done. |

## Learning path

| Stage | Directory | Status |
|---:|---|---|
| 00 | [Security orientation](../../learning-path/00-security-orientation/README.md) | Published — tests run; learner completion not recorded |
| 01 | [Web and network foundations](../../learning-path/01-web-and-network-foundations/README.md) | Published — tests run; learner completion not recorded |
| 02 | [TypeScript and Node.js security](../../learning-path/02-typescript-node-security/README.md) | Published — tests run; learner completion not recorded |
| 03 | [Threat modeling](../../learning-path/03-threat-modeling/README.md) | Published — tests run; learner completion not recorded |
| 04 | [Authentication](../../learning-path/04-authentication/README.md) | Published — tests run; learner completion not recorded |
| 05 | [Sessions and tokens](../../learning-path/05-sessions-and-tokens/README.md) | Published — tests run; learner completion not recorded |
| 06 | [Authorization](../../learning-path/06-authorization/README.md) | Published — tests run; learner completion not recorded |
| 07 | [Input validation and injection](../../learning-path/07-input-validation-and-injection/README.md) | Published — tests run; learner completion not recorded |
| 08 | [Browser security](../../learning-path/08-browser-security/README.md) | Published — tests run; learner completion not recorded |
| 09 | [REST API security](../../learning-path/09-rest-api-security/README.md) | Published — tests run; learner completion not recorded |
| 10 | [Database security](../../learning-path/10-database-security/README.md) | Published — tests run; learner completion not recorded |
| 11 | [File security](../../learning-path/11-file-security/README.md) | Published — tests run; learner completion not recorded |
| 12 | [Network and SSRF security](../../learning-path/12-network-and-ssrf-security/README.md) | Published — tests run; learner completion not recorded |
| 13 | [Business logic security](../../learning-path/13-business-logic-security/README.md) | Published — 21 stage tests + 17 solution tests passed; typecheck clean; learner completion not recorded |
| 14 | [Reliability and availability](../../learning-path/14-reliability-and-availability/README.md) | Published — 26 stage tests + 16 solution tests passed; typecheck clean; learner completion not recorded |
| 15 | [Infrastructure security](../../learning-path/15-infrastructure-security/README.md) | Planned |
| 16 | [Logging and monitoring](../../learning-path/16-logging-and-monitoring/README.md) | Planned |
| 17 | [Supply chain security](../../learning-path/17-supply-chain-security/README.md) | Planned |
| 18 | [Security testing](../../learning-path/18-security-testing/README.md) | Planned |
| 19 | [Distributed systems security](../../learning-path/19-distributed-systems-security/README.md) | Planned |
| 20 | [Capstone projects](../../learning-path/20-capstone-projects/README.md) | Planned |

## Case studies

| Case study | Status |
|---|---|
| [Authentication service](../../case-studies/01-authentication-service/README.md) | Planned |
| [Multi-tenant SaaS API](../../case-studies/02-multi-tenant-api/README.md) | Planned |
| [Secure file service](../../case-studies/03-secure-file-service/README.md) | Planned |
| [URL preview service](../../case-studies/04-url-preview-service/README.md) | Planned |
| [Payment API](../../case-studies/05-payment-api/README.md) | Planned |
| [Booking system](../../case-studies/06-booking-system/README.md) | Planned |
| [Admin management API](../../case-studies/07-admin-management-api/README.md) | Planned |

## Updating this file

- Change a status only when the evidence exists.
- Link to the lesson and to the test output or review note that supports the change.
- Never mark a topic complete only because files exist.
- Record gaps and assumptions alongside the status.

## Topic completion checklist

- [ ] Explain the concept in simple terms.
- [ ] Define the important technical terms.
- [ ] Identify the security property at risk.
- [ ] Explain the root cause.
- [ ] Recognize the vulnerable implementation.
- [ ] Implement the secure alternative in TypeScript where applicable.
- [ ] Explain why the fix works.
- [ ] Explain at least one limitation or remaining risk.
- [ ] Compare at least one alternative and its trade-offs.
- [ ] Write and run relevant security tests.
- [ ] Complete the exercises.
- [ ] Review a similar implementation independently.
- [ ] Record decisions and references.

## Before the next stage

Do not move to a new stage until this audit passes:

- [ ] Every implemented stage has a correct status in this file and in `learning-path/README.md`.
- [ ] Stage README status lines match the progress table.
- [ ] Statements such as "all stages are planned" or "no lessons exist" have been removed or updated.
- [ ] Solutions actually solve their exercises with working code and tests, and their index reflects the real layout.
- [ ] Repository-wide decisions (toolchain, package placement, safety) are recorded as ADRs.
- [ ] `AGENTS.md` and the `docs/` base agree with the current rules and flow.
- [ ] Tests and type checks were run and the results reported honestly.
- [ ] Internal Markdown links were checked.
- [ ] The curriculum file was not changed without an approved, documented decision.
- [ ] Documentation and `AGENTS.md` match the finished work.
- [ ] The work was committed and pushed; the result was reported.
