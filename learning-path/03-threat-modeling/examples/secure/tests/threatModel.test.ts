import { describe, expect, it } from 'vitest';
import {
  buildSaasThreatModel,
  type StrideCategory,
} from '../src/threatModel.js';

describe('secure SaaS threat model', () => {
  const model = buildSaasThreatModel();

  it('covers every STRIDE category', () => {
    const expected: StrideCategory[] = [
      'Spoofing',
      'Tampering',
      'Repudiation',
      'Information disclosure',
      'Denial of service',
      'Elevation of privilege',
    ];
    const covered = new Set(model.threats.map((threat) => threat.category));
    expect(expected.every((category) => covered.has(category))).toBe(true);
  });

  it('includes the cross-tenant order access case', () => {
    const threat = model.threats.find((item) => item.id === 'T2');
    expect(threat?.category).toBe('Information disclosure');
    expect(threat?.entryPoint).toContain('orderId');
  });

  it('includes the compromised administrator case', () => {
    const threat = model.threats.find((item) => item.id === 'T1');
    expect(threat?.category).toBe('Spoofing');
    expect(model.assumptions.join(' ').toLowerCase()).toContain('compromised');
  });

  it('gives every threat a mitigation, impact, and residual risk', () => {
    for (const threat of model.threats) {
      expect(threat.impact.length).toBeGreaterThan(0);
      expect(threat.mitigation.length).toBeGreaterThan(0);
      expect(threat.residualRisk.length).toBeGreaterThan(0);
    }
  });

  it('turns every threat into a requirement with a testable criterion', () => {
    expect(model.requirements).toHaveLength(model.threats.length);
    for (const requirement of model.requirements) {
      expect(requirement.threatIds[0]).toBeDefined();
      expect(
        model.threats.some((threat) => requirement.threatIds.includes(threat.id)),
      ).toBe(true);
      expect(requirement.acceptanceCriteria.length).toBeGreaterThan(0);
      for (const criterion of requirement.acceptanceCriteria) {
        expect(criterion).toContain('Given');
        expect(criterion).toContain('when');
        expect(criterion).toContain('then');
      }
    }
  });

  it('states the tenant scoping and MFA requirements explicitly', () => {
    const text = model.requirements.map((item) => item.statement).join(' ');
    expect(text).toContain('tenant');
    expect(text).toContain('owner');
    expect(text).toContain('second factor');
  });

  it('records trust boundaries and entry points', () => {
    expect(model.trustBoundaries).toContain('browser to API');
    expect(model.trustBoundaries).toContain('API to database');
    expect(model.entryPoints).toContain('GET /orders/:orderId');
  });
});
