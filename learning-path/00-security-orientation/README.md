# Stage 00 — Security Orientation and Lab Environment

**Status:** Published — tests run; learner completion not recorded.
**Goal:** Understand the purpose of application security, learn the basic vocabulary, and create a safe environment for hands-on work.
**Prerequisites:** Basic backend development. No earlier stage required.
**Estimated time:** 60–90 minutes.

This is the first stage of the [learning path](../README.md). The topic list comes from [Stage 00 in the curriculum](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-00--security-orientation-and-lab-environment).




## 1. Stage Overview

Orientation to application security vocabulary, principles, ethical boundaries, and a safe local lab. It matters because later stages assume these terms and rules. Relates to every local example in the repository. The learner can explain core terms, define an authorized scope, and run examples safely.


## 2. Prerequisites

Basic backend development and a local Node.js/TypeScript environment. No earlier stage required.


## 3. Learning Objectives

Explain vulnerability, threat, exploit, and risk; state the CIA triad; apply at least three security principles; define a lab scope; identify unsafe defaults; and run a local example without real credentials.


## 4. Topics and Subtopics

Security foundations (cybersecurity, information security, application security, backend vs network, vulnerability classes, actors, CIA, authentication/authorization/accountability), core principles (least privilege, defense in depth, secure by default, fail securely, complete mediation, reduced implicit trust), ethical boundaries (authorization, responsible disclosure, evidence, lab isolation), and lab setup. Depth: definitions and safe use, not exploitation techniques.


## 5. Practical Backend Context

Local Node.js config example comparing `0.0.0.0` with `127.0.0.1`, dummy environment files, and a disposable database when needed.


## 6. Practical Labs and Implementation Plan

Vulnerable lab config demonstrating a public default; secure config validating localhost-only values; tests for defaults and rejected hosts; design exercise defining a lab scope and cleanup plan. Do not start public services.


## 7. Testing and Verification

Run `npm test` and `npm run typecheck`; confirm the vulnerable default is documented and the secure version rejects non-local hosts. State that these tests prove configuration values, not network isolation.


## 8. Common Mistakes and Misconceptions

Treating a lab as a real target; using real credentials; confusing threat with vulnerability; assuming `localhost` and `127.0.0.1` are identical on every system; skipping cleanup.


## 9. References

NIST SSDF 1.1, Node.js Security Best Practices, OWASP Cheat Sheet Series, and the [stage references](references.md).
## Lesson

### 1. Motivation and problem

A backend developer writes a small demo service to try an idea. They copy a snippet that listens on `0.0.0.0`, run it on their laptop, and go for coffee. The service is now reachable from every network the laptop is attached to. Nothing malicious happened, but the demo crossed a boundary the developer did not intend to cross.

Security orientation is about recognizing that boundary before you write code. It answers four questions:

- What are we protecting, and from whom?
- Which words do we use to describe a weakness, a threat, and a risk?
- Which design habits reduce accidental exposure?
- Where is the line between a safe local lab and a real target?

If developers misunderstand these questions, they can build demos that leak data, run tests against systems they do not own, or believe that a single tool makes an application secure.

### 2. Mental model

#### Core vocabulary

| Term | Meaning in this repository |
|---|---|
| Cybersecurity | Protecting systems and data from unauthorized access, damage, or disruption. |
| Information security | Protecting the confidentiality, integrity, and availability of information. |
| Application security | Finding and reducing security weaknesses in software itself, especially in code and design. |
| Backend security | Application security focused on servers, APIs, services, data, and infrastructure. It overlaps with network security but is not the same thing. |
| Secure software development | Including security requirements and checks throughout design, implementation, testing, and maintenance. |
| Vulnerability | A weakness in code, design, or configuration. |
| Threat | A possible cause of harm, such as an attacker, a bug, or an accident. |
| Exploit | Input, code, or a technique that uses a vulnerability. |
| Risk | The chance that a threat uses a weakness and causes harm, considered with likelihood and impact. |
| Asset | Something worth protecting, such as an account record, a token, or a database. |
| Attack surface | All the places where someone can interact with the system. |
| Attack vector | The route used to reach a weakness. |
| Impact | The result if the weakness is used. |
| Threat actor | A person or system that can cause harm, with a goal and a level of ability. |

Security objectives are usually described as the **CIA triad**: confidentiality (only allowed readers), integrity (data is not changed without permission), and availability (the system works when needed). Authentication establishes identity; authorization decides what that identity may do; accountability means actions can be traced to an identity.

#### Core security principles

These are habits, not magic rules. Each one reduces a particular kind of mistake.

| Principle | What it means |
|---|---|
| Least privilege | Give only the permissions needed, and no more. |
| Defense in depth | Use several independent controls so one failure is not enough. |
| Secure by design | Think about security before implementation, not after. |
| Secure by default | The safe option is the one that happens when nobody changes anything. |
| Fail securely | On error, deny or stop rather than allow or continue in a privileged state. |
| Separation of duties | Do not let one identity perform an entire sensitive process alone. |
| Minimize attack surface | Remove endpoints, features, and inputs you do not need. |
| Complete mediation | Check every access, not only the first one. |
| Economy of mechanism | Prefer simple mechanisms that are easy to review. |
| Reduce implicit trust | Do not assume a request, a host, or a dependency is safe because of where it came from. |

A diagram of the lab boundaries is in [diagrams/lab-isolation.md](diagrams/lab-isolation.md).

### 3. Technical explanation

#### Ethical boundaries

A training lab and a real target are different environments. In this repository:

- You may test only the local examples you own and run yourself.
- A real system needs explicit written authorization and a defined scope before any test.
- Responsible disclosure means reporting a finding privately to the owner and giving them time to fix it.
- Evidence collection means keeping redacted notes and test output that show what happened, without publishing secrets or personal data.
- Offensive demonstrations exist to teach a defense. They must stay inside an isolated lab, and their purpose and limits must be explained.

Never disable security controls on your real machine to make a demo work. Use a disposable environment instead.

#### Lab setup

The toolchain recorded in the [authoring toolkit](../../docs/overview/authoring-toolkit.md) is:

- Node.js and npm. This stage was developed with Node.js v24.15.0 and npm 11.12.1; use a supported LTS version where possible.
- TypeScript with strict mode.
- Git and GitHub for version control. This folder is not currently a Git repository, so no commits were made.
- A local HTTP client such as `curl`, or a GUI client such as Postman.
- A local database only when a later stage needs one. Stage 00 needs none.
- Environment files with **dummy** values. Copy `.env.example` and never commit real secrets.
- Optional: Burp Suite Community or OWASP ZAP for local interception in later stages.
- Test data and disposable local accounts only.

### 4. Practical backend example

The concrete lab decision for this stage is **where a demo server listens**. A development default of `0.0.0.0` exposes the process on all interfaces. A safe lab default is `127.0.0.1`, which is loopback only.

The two example modules here resolve configuration only. They never open a socket, so running the tests cannot expose a service.

- Vulnerable: [examples/vulnerable/src/labConfig.ts](examples/vulnerable/src/labConfig.ts)
- Secure: [examples/secure/src/labConfig.ts](examples/secure/src/labConfig.ts)

### 5. Vulnerable versus secure

> **Warning: Intentionally Vulnerable Training Code**
>
> The vulnerable example contains an intentional weakness. Run it only in the isolated local lab. Do not deploy it, expose it to the internet, use real credentials, or connect it to production systems.

#### Vulnerable design decision

```ts
host: env.LAB_HOST ?? '0.0.0.0',
port: Number(env.LAB_PORT ?? 3000),
```

**What is wrong:** the default host is every interface, not localhost. There is no validation of the host or port, and no requirement that the demo be visibly labelled.

**Why it is wrong:** a developer who forgets to set `LAB_HOST` has accidentally widened the demo's audience. A typo in `LAB_PORT` becomes `NaN` instead of an error.

**How it is demonstrated safely:** the tests read the resolved object only. They show that the default is `0.0.0.0` and that a private address is accepted, without binding anything.

#### Secure design decision

```ts
const ALLOWED_HOSTS = new Set(['127.0.0.1', 'localhost']);
const host = env.LAB_HOST ?? '127.0.0.1';
if (!ALLOWED_HOSTS.has(host)) {
  throw new LabConfigError('LAB_HOST must be 127.0.0.1 or localhost for a local lab example.');
}
```

**Why it works:** the safe value is the default, and any other value must pass an explicit allowlist. Bad ports and empty labels are rejected with a clear error instead of failing silently.

**Limitations:** this code validates a configuration value; it does not enforce a firewall rule and it does not start a server. `localhost` may resolve to IPv6 `::1` on some systems, which still stays on the local machine but behaves differently from `127.0.0.1`. A later example must actually pass the validated host to the server, and OS-level isolation remains a separate control.

#### Comparison

| Aspect | Vulnerable version | Secure version |
|---|---|---|
| Default host | `0.0.0.0` | `127.0.0.1` |
| Untrusted host value | Accepted unchanged | Rejected by allowlist |
| Invalid port | Becomes `NaN` | Throws `LabConfigError` |
| Failure mode | Silent | Explicit |
| Remaining risk | Can be exposed on all interfaces | Validation is only as good as its use by the caller |

### 6. Testing and verification

From `learning-path/00-security-orientation/`:

```sh
npm install
npm test
npm run typecheck
```

`npm test` runs both example suites with Vitest. The vulnerable tests are **expected to pass**: they intentionally prove the insecure behavior so you can compare it with the secure suite. The secure tests check the localhost default, the allowlist, invalid ports, empty labels, and that error messages do not echo environment values.

What the tests prove: the resolved configuration values and the validation rules. What they do **not** prove: that a future server will use the validated host, or that the machine is firewalled. A passing suite is never proof of complete security.

### 7. Trade-offs and real-world context

In production, a service usually binds to a specific interface behind a reverse proxy, and the safe configuration is managed by deployment tooling. In a learning lab, the priority is preventing accidental exposure, so a strict localhost allowlist is appropriate even though it is less flexible.

The cost is small: you cannot test from another device unless you deliberately change the setup, and you should only do that inside an isolated network you control. The benefit is that a forgotten environment variable cannot turn a lesson into a public service.

The same pattern appears in real systems: secure defaults plus validation at a boundary reduce the damage caused by ordinary mistakes. See the [Node.js Security Best Practices](https://nodejs.org/en/learn/getting-started/security-best-practices) for runtime-level guidance and [NIST SSDF 1.1](https://csrc.nist.gov/pubs/sp/800/218/final) for the broader development process.

### 8. Common mistakes

- Starting with a definition instead of a realistic problem. Definitions alone do not build a mental model.
- Treating "vulnerability", "threat", "exploit", and "risk" as synonyms.
- Assuming TypeScript types validate runtime input. They do not; that is Stage 02.
- Believing CORS, a firewall, or a scan result proves authorization. It does not.
- Using `0.0.0.0` because "it works everywhere" in a local lesson.
- Reusing real credentials or personal data in a demo.
- Testing a system you do not own, or outside an agreed scope.
- Skipping cleanup after a lab exercise.

### 9. Exercises

See [exercises/README.md](exercises/README.md). Work through them before looking at the reference answers in [`solutions/`](../../solutions/learning-path/README.md).

### 10. Knowledge check

1. Explain the difference between a vulnerability, a threat, an exploit, and a risk using the lab default as an example.
2. Why is `127.0.0.1` a safer lab default than `0.0.0.0`, and what does it not protect against?
3. Which principle says that a forgotten environment variable should still leave the system in a safe state?
4. What would you need before testing a system that is not your local lab?
5. What do the secure tests prove, and what do they not prove?

### 11. References

See [references.md](references.md) for official sources and dates.

### 12. Cleanup

Stage 00 starts no services and creates no test data, so cleanup is minimal:

1. Stop any process you started for experimentation.
2. Delete a local `.env` file if you created one and no longer need it.
3. Keep `.env` out of version control; `.env.example` is the only file that should be committed.
4. Remove installed `node_modules` if you want to reclaim space; `package-lock.json` keeps versions reproducible.

### Completion

This lesson is implemented and its tests were run. A learner completes the stage only when they can explain the vocabulary, define an authorized testing scope, run the examples locally, and answer the knowledge check without copying. Record that in [progress.md](../../docs/progress/progress.md).

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 00](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-00--security-orientation-and-lab-environment)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
- [Progress](../../docs/progress/progress.md)
