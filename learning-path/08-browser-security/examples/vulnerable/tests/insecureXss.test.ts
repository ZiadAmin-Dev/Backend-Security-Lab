import { describe, expect, it } from 'vitest';
import { filterTags, injectHtml, renderRaw } from '../src/insecureXss.js';

const payload = '<img src=x onerror=alert(1)>';

/** These strings are what a browser would receive. No browser runs in the lab. */
describe('vulnerable XSS sinks (demonstration only)', () => {
  it('a value lands in markup without encoding', () => {
    expect(renderRaw(payload)).toContain('<img');
    expect(injectHtml('profile', payload)).toContain(payload);
  });

  it('a blocklist misses every tag except the one it knows', () => {
    // `<script>` is removed, but the dangerous attribute is untouched.
    expect(filterTags(payload)).toBe(payload);
  });
});
