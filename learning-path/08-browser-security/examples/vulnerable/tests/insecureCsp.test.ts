import { describe, expect, it } from 'vitest';
import { framingViaMetaTag, weakCsp } from '../src/insecureCsp.js';

/** Both "defenses" look like a control in a code review. Neither works. */
describe('vulnerable CSP and framing (demonstration only)', () => {
  it('the policy allows inline script and eval', () => {
    expect(weakCsp()).toContain('unsafe-inline');
    expect(weakCsp()).toContain('unsafe-eval');
  });

  it('a meta tag is not a framing header', () => {
    // The string even says DENY. Browsers ignore it for framing.
    const html = framingViaMetaTag();
    expect(html).toContain('X-Frame-Options');
    expect(html).toContain('<meta');
  });
});
