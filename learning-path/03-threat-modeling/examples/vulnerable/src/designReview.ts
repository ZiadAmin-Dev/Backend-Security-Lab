/**
 * WARNING: INSECURE DESIGN DECISION — TRAINING EXAMPLE ONLY.
 *
 * This module represents the common design habit of listing functional work
 * and promising to "add security later". It is not a vulnerable server; it is
 * an incomplete design review used for comparison with the secure version.
 */

export interface DesignReview {
  readonly functionalRequirements: readonly string[];
  readonly threats: readonly string[];
  readonly securityRequirements: readonly string[];
  readonly trustBoundaries: readonly string[];
  readonly residualRisk: string;
}

export function reviewSaasDesign(): DesignReview {
  return {
    functionalRequirements: [
      'Customers can view their orders.',
      'Administrators can manage all orders.',
    ],
    // Flaw: no one asked what could go wrong before implementation.
    threats: [],
    // Flaw: security is deferred to a later, unscheduled phase.
    securityRequirements: [],
    // Flaw: no trust boundaries were identified, so no data flow was checked.
    trustBoundaries: [],
    // Flaw: unassessed risk is reported as if it were acceptable.
    residualRisk: 'unknown',
  };
}
