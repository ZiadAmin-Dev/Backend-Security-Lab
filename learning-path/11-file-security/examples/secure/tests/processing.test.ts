import { describe, expect, it } from 'vitest';
import { formatAllowed, processorIsSafe, scanRequired, withinResourceBudget, type ProcessorConfig } from '../src/processing.js';

const locked: ProcessorConfig = {
  networkAllowed: false,
  fileSchemeAllowed: false,
  timeoutMs: 5000,
  maxMemoryMb: 256,
  allowedFormats: ['png', 'jpg', 'pdf'],
  isolated: true,
  explicitFormat: true,
};

/** The process boundary is the control, not a flag inside the engine. */
describe('file processing safety', () => {
  it('requires a locked-down processor', () => {
    expect(processorIsSafe(locked)).toBe(true);
    expect(processorIsSafe({ ...locked, networkAllowed: true })).toBe(false);
    expect(processorIsSafe({ ...locked, isolated: false })).toBe(false);
    expect(processorIsSafe({ ...locked, explicitFormat: false })).toBe(false);
    expect(processorIsSafe({ ...locked, timeoutMs: 600000 })).toBe(false);
  });

  it('bounds time and memory even for small inputs', () => {
    expect(withinResourceBudget(100, 50, locked)).toBe(true);
    expect(withinResourceBudget(6000, 50, locked)).toBe(false);
    expect(withinResourceBudget(100, 300, locked)).toBe(false);
  });

  it('accepts only declared formats and scans documents', () => {
    expect(formatAllowed('png', locked)).toBe(true);
    expect(formatAllowed('ps', locked)).toBe(false);
    expect(scanRequired('pdf')).toBe(true);
    expect(scanRequired('image')).toBe(false);
  });
});
