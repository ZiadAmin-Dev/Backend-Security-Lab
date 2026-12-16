import { describe, expect, it } from 'vitest';
import {
  buildStrictCsp,
  cspHeaderName,
  nonceIsFresh,
  rejectsUnsafeDirective,
  scriptTag,
  scriptWouldExecute,
} from '../src/csp.js';

const nonce = 'a'.repeat(32);

/** A policy is only useful if an injected script cannot satisfy it. */
describe('strict Content Security Policy', () => {
  it('uses a nonce and blocks objects, base and unsafe keywords', () => {
    const policy = buildStrictCsp({ nonce });
    expect(policy).toContain(`'nonce-${nonce}'`);
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("base-uri 'none'");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(rejectsUnsafeDirective(policy)).toBe(true);
  });

  it('names report-only separately', () => {
    expect(cspHeaderName(true)).toBe('Content-Security-Policy-Report-Only');
    expect(cspHeaderName(false)).toBe('Content-Security-Policy');
  });

  it('requires a fresh, unguessable nonce', () => {
    expect(nonceIsFresh([], nonce)).toBe(true);
    // A reused nonce can be learned by an attacker and copied into an injected tag.
    expect(nonceIsFresh([nonce], nonce)).toBe(false);
    expect(nonceIsFresh([], 'short')).toBe(false);
  });

  it('blocks a script without the nonce', () => {
    const policy = buildStrictCsp({ nonce });
    expect(scriptWouldExecute(policy, nonce)).toBe(true);
    expect(scriptWouldExecute(policy, undefined)).toBe(false);
    expect(scriptWouldExecute(policy, 'b'.repeat(32))).toBe(false);
  });

  it('puts the nonce only into server-written tags', () => {
    expect(scriptTag(nonce, '/main.js')).toContain(`nonce="${nonce}"`);
  });
});
