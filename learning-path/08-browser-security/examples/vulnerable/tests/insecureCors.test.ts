import { describe, expect, it } from 'vitest';
import { corsHeaders } from '../src/insecureCors.js';

/** Watch any origin become a credentialed, trusted reader. */
describe('vulnerable CORS (demonstration only)', () => {
  it('reflects an attacker origin and allows credentials', () => {
    const headers = corsHeaders('https://evil.test');
    expect(headers['Access-Control-Allow-Origin']).toBe('https://evil.test');
    expect(headers['Access-Control-Allow-Credentials']).toBe('true');
  });

  it('never tells caches the response varied', () => {
    expect(corsHeaders('https://evil.test')['Vary']).toBeUndefined();
  });
});
