# Stage 03 — Security Architecture and Threat Modeling

**Status:** Published — tests run; learner completion not recorded.
**Goal:** Learn to identify security risks before implementing a feature.
**Prerequisites:** [Stage 00](../00-security-orientation/README.md), [Stage 01](../01-web-and-network-foundations/README.md), and [Stage 02](../02-typescript-node-security/README.md).
**Estimated time:** 90–120 minutes.

The topic list comes from [Stage 03 in the curriculum](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-03--security-architecture-and-threat-modeling).

## 1. Motivation and problem

A team is building a multi-tenant SaaS. The ticket says "customers can view orders" and "admins can manage orders". Both features work in the first release. Then a customer discovers that changing the order ID in a URL shows another company's order, and an attacker guesses an admin password.

Neither problem was a parsing bug. Both were design decisions nobody examined early enough: the system did not say whose order an ID refers to, and it treated an admin credential as sufficient forever. Threat modeling is the habit of asking "what could go wrong here?" before writing the feature.

## 2. Mental model

### Secure design foundations

- Secure software development lifecycle (SSDLC): security requirements, design, implementation, testing, and maintenance all include security work.
- Functional requirements say what the system does. Security requirements say what it must *not* allow and which properties it must preserve.
- Trust boundary: a place where data or control passes from one trust level to another, such as browser to API or API to database.
- Data classification and data-flow diagrams (DFDs) identify what is sensitive and where it moves.
- Attack surface analysis inventories entry points that an attacker can reach.
- Abuse cases and misuse cases describe features used in ways the designer did not intend.

### Threat modeling

Threat modeling answers four questions: what are we building, what can go wrong, what will we do about it, and how do we know the work helped.

**STRIDE** is a prompt for finding threats:

| Letter | Threat | Backend example |
|---|---|---|
| S | Spoofing | Using another user's or admin's identity |
| T | Tampering | Changing a price sent by the client |
| R | Repudiation | Performing an admin action with no audit trail |
| I | Information disclosure | Reading another tenant's order |
| D | Denial of service | Unbounded query exhausting the database |
| E | Elevation of privilege | A customer reaching an admin function |

Other tools include attack trees, entry-point lists, and data-flow analysis. Risk is informed by likelihood and impact, not by fear. Mitigations are chosen, residual risk is recorded, and security acceptance criteria make the decision testable.

A DFD with trust boundaries is in [diagrams/dfd.md](diagrams/dfd.md).

## 3. Technical explanation

A useful threat has a specific entry point, an asset, an impact, and a mitigation. "The site could be hacked" is not a threat; "a customer changes `orderId` and reads another tenant's order" is.

The output of a threat model is not a report that gets filed. It is a set of security requirements, each with acceptance criteria that can be verified. For example:

> Given customer A and an order owned by customer B, when A requests that order, then the API returns 404 and no order fields are exposed.

That criterion later becomes a test in Stage 06. Threat modeling does not replace authorization code; it tells you which code to write and which tests matter.

Assumptions must be written down. This model assumes customers call endpoints directly and that admin credentials can be compromised. If an assumption changes, the model must be revisited.

## 4. Practical backend example

The curriculum asks for a threat model of a small SaaS backend with customers, orders, and administrators, including cross-customer order access and compromised admin credentials.

- Insecure design review: [examples/vulnerable/src/designReview.ts](examples/vulnerable/src/designReview.ts)
- Secure threat model: [examples/secure/src/threatModel.ts](examples/secure/src/threatModel.ts)

Both are design artifacts, not servers. They run through pure functions and tests.

## 5. Insecure versus secure design decisions

> **Warning: Intentionally Insecure Design Decision**
>
> The vulnerable example is a deliberately incomplete review. Do not use it as a template for real design work.

### Insecure design decision

```ts
threats: [],
securityRequirements: [],
trustBoundaries: [],
residualRisk: 'unknown',
```

**What is wrong:** the review only lists functional work. Security is deferred with no owner, no artefacts, and no schedule.

**Why it is wrong:** nobody has described the boundary between a customer and another tenant's order, so the implementation has no requirement to enforce it. The admin credential is treated as perfect, so no second factor is planned.

**How it is demonstrated safely:** tests assert the empty lists and show that neither the tenant case nor the admin case appears anywhere.

### Secure design decision

```ts
const requirements = requirementsFromThreats(threats);
```

**Why it works:** each STRIDE threat maps to a requirement and a Given/When/Then criterion. Residuals are explicit. The model identifies where trust changes and which assets need protection.

**Limitations:** a model reflects its assumptions. A missed entry point produces a missed threat. It does not implement or prove any control, and it must be updated when the design changes.

### Comparison

| Aspect | Insecure review | Secure threat model |
|---|---|---|
| Threats | None | STRIDE coverage |
| Trust boundaries | None | Explicit list |
| Security requirements | Deferred | Derived from threats |
| Acceptance criteria | None | Given/When/Then |
| Residual risk | `unknown` | Recorded per threat |
| Remaining risk | Design gaps reach code | Missed assumptions still possible |

## 6. Testing and verification

From `learning-path/03-threat-modeling/`:

```sh
npm install
npm test
npm run typecheck
```

Vulnerable tests document the empty review. Secure tests check STRIDE coverage, the two required cases, non-empty mitigations and residual risks, one requirement per threat, Given/When/Then criteria, explicit tenant/MFA requirements, and recorded boundaries.

The tests prove the artifact is internally consistent. They do not prove the threats are complete or that any control works — that is code review and security testing in later stages.

## 7. Trade-offs and real-world context

Threat modeling takes time. A lightweight model done during design is cheaper than fixing a design flaw after release, but a heavy process applied everywhere can slow a team down. Scale the depth to the risk: a new payment flow deserves more attention than a static content page.

In real codebases, reviewers look for the assets, the boundaries, and the decisions that treat a client value as trusted. A model that nobody updates becomes misleading, so link it to change review.

## 8. Common mistakes

- Modelling the technology instead of the assets and data flows.
- Treating STRIDE as a checklist to fill without reasoning.
- Skipping abuse cases because the feature "has no input".
- Assuming an internal network or an admin session removes risk.
- Writing requirements that cannot be tested.
- Reporting no residual risk after "all mitigations are done".
- Never revisiting the model after the design changes.

## 9. Exercises

See [exercises/README.md](exercises/README.md). Complete worked answers with code and tests are in [`solutions/`](../../solutions/learning-path/README.md).

## 10. Knowledge check

1. Why is "the site could be hacked" not a useful threat?
2. Which STRIDE category covers another tenant reading an order, and which covers an admin action with no audit trail?
3. What is a trust boundary, and name two in the SaaS example.
4. Why is residual risk recorded even after a mitigation?
5. What do the secure tests prove, and what do they not prove?

## 11. References

See [references.md](references.md).

## 12. Cleanup

No servers, files, or credentials are created. Remove any experiment scripts you add, and keep the model updated if you extend the scenario.

## Completion

This lesson is implemented and its tests were run. The learner completes it by producing a small threat model with requirements and acceptance criteria, and answering the knowledge check. Record that in [progress.md](../../docs/progress/progress.md).
