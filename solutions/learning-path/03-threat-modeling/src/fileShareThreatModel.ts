/**
 * Complete solution for the Stage 03 challenge exercise.
 *
 * A small threat model for a link-based file-sharing service. This is a design
 * artifact, not an implementation of the controls it recommends.
 */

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

export interface FileShareThreatModel {
  readonly assets: readonly string[];
  readonly trustBoundaries: readonly string[];
  readonly assumptions: readonly string[];
  readonly threats: readonly Threat[];
  readonly requirements: readonly Requirement[];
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

const CRITERIA: Readonly<Record<string, readonly string[]>> = {
  F1: [
    'Given a share link past its expiry, when a caller opens it, then access is denied.',
  ],
  F2: [
    'Given a caller tries a sequential token, when the lookup runs, then no file is found and no timing difference reveals a valid token.',
  ],
  F3: [
    'Given an admin deletes a file, when the action completes, then an audit event records actor, file, time, and correlation ID.',
  ],
  F4: [
    'Given a regular user, when the admin delete endpoint is called, then access is denied by default.',
  ],
};

const STATEMENTS: Readonly<Record<string, string>> = {
  F1: 'Share links expire and can be revoked.',
  F2: 'Share tokens are high-entropy and never sequential.',
  F3: 'Administrative deletions produce attributable audit events.',
  F4: 'Administrative endpoints deny access by default.',
};

export function buildFileShareThreatModel(): FileShareThreatModel {
  return {
    assets: ['shared files', 'share links', 'administrative authority', 'audit trail'],
    trustBoundaries: [
      'recipient browser to share endpoint',
      'user to administrative functions',
      'application to audit store',
    ],
    assumptions: [
      'Anyone holding a link may be outside the company.',
      'Link tokens can leak through logs or referrer headers.',
      'Administrative credentials can be compromised.',
    ],
    threats: THREATS,
    requirements: THREATS.map((threat) => ({
      id: `R-${threat.id}`,
      statement: STATEMENTS[threat.id] ?? threat.mitigation,
      threatId: threat.id,
      acceptanceCriteria: CRITERIA[threat.id] ?? [],
    })),
  };
}
