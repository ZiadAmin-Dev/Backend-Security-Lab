# Solutions — Stage 03

Complete worked answers for the [Stage 03 exercises](../../../learning-path/03-threat-modeling/exercises/README.md). Every exercise is solved with a working artifact and tests, not only described.

## Beginner — Recognize the issue

The insecure review returns four empty or unassessed fields:

```ts
threats: [],
securityRequirements: [],
trustBoundaries: [],
residualRisk: 'unknown',
```

A plan that says "we will add security later" provides no input to design review and no input to testing. There is nothing to assign, nothing to verify, and no record of what risk remains.

## Intermediate — Fix and verify

Full secure model: [`examples/secure/src/threatModel.ts`](../../../learning-path/03-threat-modeling/examples/secure/src/threatModel.ts)
Full tests: [`examples/secure/tests/threatModel.test.ts`](../../../learning-path/03-threat-modeling/examples/secure/tests/threatModel.test.ts)

The two required threats look like this:

```ts
{
  id: 'T2',
  title: 'Customer reads another customer’s order',
  category: 'Information disclosure',
  entryPoint: 'GET /orders/:orderId',
  asset: 'customer order records',
  impact: 'One tenant sees another tenant’s data.',
  likelihood: 'high',
  mitigation: 'Scope every order lookup to the authenticated tenant and owner.',
  residualRisk: 'A future query that omits the scope can reintroduce the flaw.',
}
```

```ts
{
  id: 'T1',
  title: 'Compromised administrator credential',
  category: 'Spoofing',
  entryPoint: 'admin login and privileged endpoints',
  asset: 'administrative authority',
  impact: 'An attacker can change roles and access every tenant.',
  likelihood: 'medium',
  mitigation: 'Require MFA for administrative actions and short-lived sessions.',
  residualRisk: 'A stolen active session can still be used until revoked.',
}
```

A requirement and criterion derived from `T2`:

```ts
{
  id: 'R-T2',
  statement: 'Order reads are scoped to the authenticated tenant and owner.',
  threatIds: ['T2'],
  acceptanceCriteria: [
    'Given customer A and an order owned by customer B, when A requests that order, then the API returns 404 and no order fields are exposed.',
  ],
}
```

Tests prove STRIDE coverage, both required cases, non-empty mitigations and residuals, one requirement per threat, Given/When/Then criteria, explicit tenant/MFA wording, and recorded boundaries. `npm run typecheck` passes under strict mode.

Limitations: the model does not implement authorization or MFA. It only states what those controls must achieve.

## Challenge — Threat-model a link-based file service

### Findings

| STRIDE | Threat | Root cause | Requirement |
|---|---|---|---|
| Spoofing | A leaked link is used by an outsider | Link alone proves access | Links expire and can be revoked |
| Information disclosure | Sequential tokens let callers enumerate files | Identifiers are guessable | High-entropy, non-sequential tokens |
| Repudiation | Admin deletion leaves no record | No audit event is written | Attributable audit events |
| Elevation of privilege | A user calls the admin delete route | Privileged route lacks a server check | Deny by default on admin routes |

The most important finding is enumeration, because it exposes every file rather than one. The missing audit record matters because it prevents investigation after the fact.

### Complete corrected artifact

File: [`src/fileShareThreatModel.ts`](src/fileShareThreatModel.ts)

```ts
export type StrideCategory =
  | 'Spoofing'
  | 'Tampering'
  | 'Repudiation'
  | 'Information disclosure'
  | 'Denial of service'
  | 'Elevation of privilege';

export interface Threat {
  readonly id: string;
  readonly title: string;
  readonly category: StrideCategory;
  readonly entryPoint: string;
  readonly asset: string;
  readonly mitigation: string;
  readonly residualRisk: string;
}

export interface Requirement {
  readonly id: string;
  readonly statement: string;
  readonly threatId: string;
  readonly acceptanceCriteria: readonly string[];
}

const THREATS: readonly Threat[] = [
  {
    id: 'F1',
    title: 'A leaked share link is used by an outsider',
    category: 'Spoofing',
    entryPoint: 'share link URL',
    asset: 'shared file contents',
    mitigation: 'Give links an expiry and an optional passphrase; support revocation.',
    residualRisk: 'A recipient can still forward a live link.',
  },
  {
    id: 'F2',
    title: 'Sequential link IDs let a caller enumerate files',
    category: 'Information disclosure',
    entryPoint: 'GET /share/:token',
    asset: 'all shared files',
    mitigation: 'Use high-entropy random tokens and never expose sequential IDs.',
    residualRisk: 'Tokens can leak through logs or referrer headers.',
  },
  {
    id: 'F3',
    title: 'An administrator deletes a file with no audit record',
    category: 'Repudiation',
    entryPoint: 'admin delete endpoint',
    asset: 'audit trail and file integrity',
    mitigation: 'Write an immutable audit event with actor, file, time, and correlation ID.',
    residualRisk: 'A compromised logging pipeline can hide events.',
  },
  {
    id: 'F4',
    title: 'A regular user invokes the admin delete endpoint',
    category: 'Elevation of privilege',
    entryPoint: 'admin delete endpoint',
    asset: 'administrative function',
    mitigation: 'Deny by default and check role on the server for every admin route.',
    residualRisk: 'A newly added route may omit the check.',
  },
];

export function buildFileShareThreatModel() {
  const statements: Record<string, string> = {
    F1: 'Share links expire and can be revoked.',
    F2: 'Share tokens are high-entropy and never sequential.',
    F3: 'Administrative deletions produce attributable audit events.',
    F4: 'Administrative endpoints deny access by default.',
  };
  const criteria: Record<string, readonly string[]> = {
    F1: ['Given a share link past its expiry, when a caller opens it, then access is denied.'],
    F2: ['Given a caller tries a sequential token, when the lookup runs, then no file is found.'],
    F3: ['Given an admin deletes a file, when the action completes, then an audit event records actor, file, time, and correlation ID.'],
    F4: ['Given a regular user, when the admin delete endpoint is called, then access is denied by default.'],
  };
  return {
    threats: THREATS,
    requirements: THREATS.map((threat) => ({
      id: `R-${threat.id}`,
      statement: statements[threat.id] ?? threat.mitigation,
      threatId: threat.id,
      acceptanceCriteria: criteria[threat.id] ?? [],
    })),
  };
}
```

The full file also records assets, trust boundaries, and assumptions.

### Tests that verify the artifact

File: [`tests/fileShareThreatModel.test.ts`](tests/fileShareThreatModel.test.ts)

```ts
import { describe, expect, it } from 'vitest';
import { buildFileShareThreatModel } from '../src/fileShareThreatModel.js';

describe('Stage 03 challenge solution', () => {
  const model = buildFileShareThreatModel();

  it('covers spoofing, information disclosure, repudiation, and privilege threats', () => {
    const categories = new Set(model.threats.map((threat) => threat.category));
    expect(categories.has('Spoofing')).toBe(true);
    expect(categories.has('Information disclosure')).toBe(true);
    expect(categories.has('Repudiation')).toBe(true);
    expect(categories.has('Elevation of privilege')).toBe(true);
  });

  it('turns each threat into one testable requirement', () => {
    expect(model.requirements).toHaveLength(model.threats.length);
    for (const requirement of model.requirements) {
      expect(
        model.threats.some((threat) => threat.id === requirement.threatId),
      ).toBe(true);
      expect(requirement.acceptanceCriteria.length).toBeGreaterThan(0);
      for (const criterion of requirement.acceptanceCriteria) {
        expect(criterion).toContain('Given');
        expect(criterion).toContain('when');
        expect(criterion).toContain('then');
      }
    }
  });
});
```

The full test file also checks entry points, assets, mitigations, residual risks, and explicit requirement wording.

Run the solution tests with the stage's local Vitest binary:

```sh
cd solutions/learning-path/03-threat-modeling
../../../learning-path/03-threat-modeling/node_modules/.bin/vitest run
```

Limitations: the artifact states requirements, it does not implement link expiry, token generation, audit logging, or authorization. The model must be revisited if the design changes.
