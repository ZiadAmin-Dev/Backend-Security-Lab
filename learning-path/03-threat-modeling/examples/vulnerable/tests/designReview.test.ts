import { describe, expect, it } from 'vitest';
import { reviewSaasDesign } from '../src/designReview.js';

/** These tests document the gaps in an insecure design review. */
describe('insecure design review (intentional gaps)', () => {
  const review = reviewSaasDesign();

  it('identifies no threats at all', () => {
    expect(review.threats).toHaveLength(0);
  });

  it('misses the cross-tenant order access case', () => {
    const text = review.securityRequirements.join(' ').toLowerCase();
    expect(text).not.toContain('tenant');
    expect(text).not.toContain('owner');
  });

  it('misses the compromised administrator case', () => {
    const text = review.securityRequirements.join(' ').toLowerCase();
    expect(text).not.toContain('admin');
    expect(text).not.toContain('factor');
  });

  it('identifies no trust boundaries', () => {
    expect(review.trustBoundaries).toHaveLength(0);
  });

  it('leaves residual risk unassessed', () => {
    expect(review.residualRisk).toBe('unknown');
  });
});
