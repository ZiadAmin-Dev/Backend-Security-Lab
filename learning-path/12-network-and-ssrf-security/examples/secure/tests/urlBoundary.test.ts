import { describe, expect, it } from 'vitest';
import { buildRequestUrl, parseDestination } from '../src/urlBoundary.js';

/** One parser, one allowlist, and the request rebuilt from validated parts. */
describe('URL boundary', () => {
  it('keeps only scheme, host and port from a normal URL', () => {
    expect(parseDestination('https://preview.example/page?x=1')).toEqual({
      scheme: 'https',
      host: 'preview.example',
      port: 443,
    });
    expect(parseDestination('http://preview.example:80/')).toEqual({
      scheme: 'http',
      host: 'preview.example',
      port: 80,
    });
  });

  it('refuses schemes and ports that were not allowed', () => {
    expect(() => parseDestination('file:///etc/passwd')).toThrow('Scheme');
    expect(() => parseDestination('gopher://127.0.0.1/')).toThrow('Scheme');
    expect(() => parseDestination('http://preview.example:8080/')).toThrow('Port');
  });

  it('refuses userinfo and parser-disagreement shapes', () => {
    expect(() => parseDestination('http://user@preview.example/')).toThrow('Userinfo');
    expect(() => parseDestination('http://good.example@evil.example/')).toThrow('Userinfo');
    expect(() => parseDestination('http://example.com\\@evil.com/')).toThrow('Ambiguous');
    expect(() => parseDestination('http://%31%32%37.0.0.1/')).toThrow('Authority');
    expect(() => parseDestination('http://preview.example./')).toThrow('Bad hostname');
  });

  it('normalises odd IP spellings so the address check still sees them', () => {
    // A string blocklist for "127.0.0.1" misses this. The parser does not.
    expect(parseDestination('http://2130706433/admin').host).toBe('127.0.0.1');
    expect(parseDestination('http://127.1/admin').host).toBe('127.0.0.1');
  });

  it('builds the request from the destination, not the caller path', () => {
    const destination = parseDestination('https://preview.example/attacker?next=http://evil');
    expect(buildRequestUrl(destination, '/fixed')).toBe('https://preview.example:443/fixed');
    expect(() => buildRequestUrl(destination, '//evil')).toThrow('Path');
  });
});
