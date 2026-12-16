import { describe, expect, it } from 'vitest';
import { PROCESSOR_CONFIG, safe } from '../src/insecureProcessing.js';

/** Everything the doc says to avoid is enabled. */
describe('vulnerable processor config (demonstration only)', () => {
  it('allows network, local files and long runs', () => {
    expect(PROCESSOR_CONFIG.networkAllowed).toBe(true);
    expect(PROCESSOR_CONFIG.fileSchemeAllowed).toBe(true);
    expect(PROCESSOR_CONFIG.timeoutMs).toBe(600_000);
    expect(PROCESSOR_CONFIG.isolated).toBe(false);
    expect(safe()).toBe(true);
  });
});
