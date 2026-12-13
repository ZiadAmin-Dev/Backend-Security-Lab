/**
 * Secure design artifact for Stage 03.
 *
 * This module does not implement controls. It identifies what can go wrong in
 * a small SaaS backend, turns threats into security requirements, and makes
 * each requirement testable through acceptance criteria.
 */

export type StrideCategory =
  | 'Spoofing'
  | 'Tampering'
  | 'Repudiation'
  | 'Information disclosure'
  | 'Denial of service'
  | 'Elevation of privilege';

export type Likelihood = 'low' | 'medium' | 'high';

export interface Threat {
  readonly id: string;
  readonly title: string;
  readonly category: StrideCategory;
  readonly entryPoint: string;
  readonly asset: string;
  readonly impact: string;
  readonly likelihood: Likelihood;
  readonly mitigation: string;
  readonly residualRisk: string;
}

export interface SecurityRequirement {
  readonly id: string;
  readonly statement: string;
  readonly threatIds: readonly string[];
  readonly acceptanceCriteria: readonly string[];
}

export interface ThreatModel {
  readonly system: string;
  readonly assets: readonly string[];
  readonly trustBoundaries: readonly string[];
  readonly entryPoints: readonly string[];
  readonly assumptions: readonly string[];
  readonly threats: readonly Threat[];
  readonly requirements: readonly SecurityRequirement[];
}

const THREATS: readonly Threat[] = [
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
  },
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
  },
  {
    id: 'T3',
    title: 'Client-supplied order total is trusted',
    category: 'Tampering',
    entryPoint: 'POST /orders',
    asset: 'order price',
    impact: 'A customer can set an arbitrary price.',
    likelihood: 'medium',
    mitigation: 'Compute prices on the server from a trusted catalog.',
    residualRisk: 'Business rule errors remain possible in the catalog logic.',
  },
  {
    id: 'T4',
    title: 'Customer calls an administrator endpoint',
    category: 'Elevation of privilege',
    entryPoint: 'admin routes',
    asset: 'administrative functions',
    impact: 'A regular user performs privileged actions.',
    likelihood: 'medium',
    mitigation: 'Deny by default and enforce function-level authorization.',
    residualRisk: 'A newly added route may forget the check.',
  },
  {
    id: 'T5',
    title: 'Administrative action is not attributable',
    category: 'Repudiation',
    entryPoint: 'admin routes',
    asset: 'audit trail',
    impact: 'No evidence shows who changed a record.',
    likelihood: 'low',
    mitigation: 'Write structured audit events with a correlation ID.',
    residualRisk: 'A compromised admin can still affect logs they can write.',
  },
  {
    id: 'T6',
    title: 'Unbounded order query exhausts the database',
    category: 'Denial of service',
    entryPoint: 'GET /orders',
    asset: 'database availability',
    impact: 'Other tenants cannot use the service.',
    likelihood: 'medium',
    mitigation: 'Bound pagination, add timeouts, and cap result size.',
    residualRisk: 'A distributed flood still needs infrastructure controls.',
  },
];

const ACCEPTANCE_CRITERIA: Readonly<Record<string, readonly string[]>> = {
  T1: [
    'Given an admin without a recent second factor, when a privileged action is requested, then it is denied and a security event is written.',
  ],
  T2: [
    'Given customer A and an order owned by customer B, when A requests that order, then the API returns 404 and no order fields are exposed.',
  ],
  T3: [
    'Given a client sends a price in the order body, when the order is created, then the stored total comes from the server catalog.',
  ],
  T4: [
    'Given a regular customer, when an admin route is called, then access is denied by default.',
  ],
  T5: [
    'Given an admin changes a role, when the action completes, then an audit event records actor, action, target, and correlation ID.',
  ],
  T6: [
    'Given a request asks for more than the page limit, when the query runs, then results are capped and the request completes within the timeout.',
  ],
};

const REQUIREMENT_TEXT: Readonly<Record<string, string>> = {
  T1: 'Administrative actions require a recent second factor.',
  T2: 'Order reads are scoped to the authenticated tenant and owner.',
  T3: 'Prices are derived on the server, never from client input.',
  T4: 'Administrative functions deny access by default.',
  T5: 'Sensitive administrative actions produce attributable audit events.',
  T6: 'Order queries use bounded pagination and timeouts.',
};

export function requirementsFromThreats(
  threats: readonly Threat[],
): readonly SecurityRequirement[] {
  return threats.map((threat) => ({
    id: `R-${threat.id}`,
    statement: REQUIREMENT_TEXT[threat.id] ?? threat.mitigation,
    threatIds: [threat.id],
    acceptanceCriteria: ACCEPTANCE_CRITERIA[threat.id] ?? [],
  }));
}

export function buildSaasThreatModel(): ThreatModel {
  return {
    system: 'Small multi-tenant SaaS with customers, orders, and administrators',
    assets: [
      'customer account records',
      'customer order records',
      'administrative authority',
      'audit trail',
    ],
    trustBoundaries: [
      'browser to API',
      'API to database',
      'API to administrative functions',
    ],
    entryPoints: [
      'login',
      'GET /orders/:orderId',
      'GET /orders',
      'POST /orders',
      'admin routes',
    ],
    assumptions: [
      'Customers are untrusted and may call endpoints directly.',
      'Administrator credentials can be compromised.',
      'The network between services is not automatically trusted.',
    ],
    threats: THREATS,
    requirements: requirementsFromThreats(THREATS),
  };
}
