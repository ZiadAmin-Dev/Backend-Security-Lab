import { describe, expect, it } from 'vitest';
import {
  allContentRefsAllowed,
  connectionPinned,
  externalRefAllowed,
  tlsConfigSafe,
  urlsInContent,
  xmlParserConfigSafe,
} from '../src/remoteFetch.js';
import type { PinnedDestination } from '../src/addressPolicy.js';

/** URLs inside content are outbound requests too. */
const publicDns = { addresses: ['93.184.216.34'], resolvedAt: 1_000 };

describe('remote fetching', () => {
  it('allows only https public references', () => {
    expect(externalRefAllowed('https://cdn.example/a.png', publicDns, 2_000)).toBe(true);
    expect(externalRefAllowed('http://cdn.example/a.png', publicDns, 2_000)).toBe(false);
    expect(externalRefAllowed('file:///etc/passwd', publicDns, 2_000)).toBe(false);
    expect(externalRefAllowed('gopher://127.0.0.1/', publicDns, 2_000)).toBe(false);
    expect(externalRefAllowed('https://cdn.example/a.png', {
      addresses: ['169.254.169.254'], resolvedAt: 1_000,
    }, 2_000)).toBe(false);
    expect(externalRefAllowed('https://cdn.example/a.png', publicDns, 2_000, new Set(['other.example'])))
      .toBe(false);
  });

  it('disables external entities and DTDs', () => {
    expect(xmlParserConfigSafe({ resolveExternalEntities: false, loadExternalDtd: false })).toBe(true);
    expect(xmlParserConfigSafe({ resolveExternalEntities: true, loadExternalDtd: false })).toBe(false);
    expect(xmlParserConfigSafe({ resolveExternalEntities: false, loadExternalDtd: true })).toBe(false);
  });

  it('checks every URL a renderer might follow', () => {
    const content = '<img src="https://cdn.example/a.png"><style>url(file:///etc/passwd)</style>';
    expect(urlsInContent(content)).toEqual(['https://cdn.example/a.png', 'file:///etc/passwd']);
    expect(allContentRefsAllowed(content, new Map([
      ['https://cdn.example/a.png', publicDns],
      ['file:///etc/passwd', publicDns],
    ]), 2_000)).toBe(false);
    expect(allContentRefsAllowed('<img src="https://cdn.example/a.png">', new Map([
      ['https://cdn.example/a.png', publicDns],
    ]), 2_000)).toBe(true);
  });

  it('verifies TLS for the hostname and keeps the pinned address', () => {
    expect(tlsConfigSafe({ rejectUnauthorized: true, servername: 'cdn.example', host: 'cdn.example' })).toBe(true);
    expect(tlsConfigSafe({ rejectUnauthorized: false, servername: 'cdn.example', host: 'cdn.example' })).toBe(false);
    expect(tlsConfigSafe({ rejectUnauthorized: true, servername: '93.184.216.34', host: 'cdn.example' })).toBe(false);
    const pinned: PinnedDestination = { host: 'cdn.example', address: '93.184.216.34', port: 443 };
    expect(connectionPinned(pinned, '93.184.216.34')).toBe(true);
    expect(connectionPinned(pinned, '127.0.0.1')).toBe(false);
  });
});
