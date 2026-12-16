import { describe, expect, it } from 'vitest';
import { safeRedirectChain, type Hop, type ValidateHop } from '../src/redirects.js';

/** A redirect is a new destination, not the same request somewhere else. */
const first: Hop = { scheme: 'https', host: 'a.example', port: 443, address: '93.184.216.34' };
const second: Hop = { scheme: 'https', host: 'b.example', port: 443, address: '93.184.216.35' };

const validate: ValidateHop = (raw) => {
  if (raw === 'https://b.example/') return second;
  if (raw === 'https://c.example/') return { ...second, host: 'c.example' };
  return null; // includes http://, metadata addresses and unknown hosts
};

describe('redirect handling', () => {
  it('stops on a final response without walking further', () => {
    expect(safeRedirectChain(first, [{ status: 200 }], validate)).toMatchObject({ ok: true, final: first });
    expect(safeRedirectChain(first, [{ status: 302 }], validate)).toMatchObject({ ok: true, final: first });
  });

  it('revalidates every hop', () => {
    expect(safeRedirectChain(first, [{ status: 302, location: 'https://b.example/' }], validate))
      .toMatchObject({ ok: true, final: second });
    expect(safeRedirectChain(first, [{ status: 302, location: 'file:///etc/passwd' }], validate))
      .toMatchObject({ ok: false, reason: 'Redirect target failed validation' });
    expect(safeRedirectChain(first, [{ status: 302, location: 'http://169.254.169.254/' }], validate))
      .toMatchObject({ ok: false });
  });

  it('refuses a scheme downgrade and a long chain', () => {
    const downgrade: ValidateHop = () => ({ ...second, scheme: 'http', port: 80 });
    expect(safeRedirectChain(first, [{ status: 302, location: 'http://b.example/' }], downgrade))
      .toMatchObject({ ok: false, reason: 'Scheme downgrade in redirect' });
    const chain = Array.from({ length: 4 }, () => ({ status: 302, location: 'https://b.example/' }));
    expect(safeRedirectChain(first, chain, validate, 3)).toMatchObject({ ok: false, reason: 'Redirect budget exhausted' });
  });
});
