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

  it('names an entry point and an asset for every threat', () => {
    for (const threat of model.threats) {
      expect(threat.entryPoint.length).toBeGreaterThan(0);
      expect(threat.asset.length).toBeGreaterThan(0);
      expect(threat.mitigation.length).toBeGreaterThan(0);
      expect(threat.residualRisk.length).toBeGreaterThan(0);
    }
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

  it('states the share-token, audit, and admin authorization requirements', () => {
    const text = model.requirements.map((item) => item.statement).join(' ');
    expect(text).toContain('high-entropy');
    expect(text).toContain('audit');
    expect(text).toContain('deny access by default');
  });

  it('records trust boundaries and assumptions', () => {
    expect(model.trustBoundaries.length).toBeGreaterThan(0);
    expect(model.assumptions.join(' ').toLowerCase()).toContain('outside the company');
  });
});
