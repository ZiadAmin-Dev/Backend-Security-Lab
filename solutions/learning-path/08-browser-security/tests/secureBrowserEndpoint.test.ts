import { describe, expect, it } from 'vitest';
import { createSecureEndpoint, type BrowserRequest } from '../src/secureBrowserEndpoint.js';

const endpoint = createSecureEndpoint(
  'lab-secret',
  ['https://trusted.example.test'],
  { home: 'https://good.example/', orders: 'https://good.example/orders' },
);
const token = endpoint.issueToken('session-a');
const good: BrowserRequest = {
  method: 'POST',
  sessionId: 'session-a',
  origin: 'https://trusted.example.test',
  fetchSite: 'same-origin',
  csrfToken: token,
  displayName: '<img onerror=alert(1)>',
  nextKey: 'orders',
};

/**
 * One request, four browser surfaces. Every test asks whether a value stayed
 * data, and whether the server made its own decision before the browser did.
 */
describe('Stage 08 challenge solution', () => {
  it('accepts a fully checked state change', () => {
    const response = endpoint.handle(good);
    expect(response.status).toBe(200);
    expect(response.headers['Content-Type']).toBe('application/json');
    expect(response.headers['Access-Control-Allow-Origin']).toBe('https://trusted.example.test');
    expect(response.headers['Vary']).toBe('Origin');
  });

  it('refuses a forged or cross-site state change', () => {
    expect(endpoint.handle({ ...good, csrfToken: undefined }).status).toBe(403);
    expect(endpoint.handle({ ...good, csrfToken: 'forged' }).status).toBe(403);
    expect(endpoint.handle({ ...good, fetchSite: 'cross-site' }).status).toBe(403);
    expect(endpoint.handle({ ...good, origin: 'https://evil.test' }).status).toBe(403);
    // A token from another session does not travel.
    expect(endpoint.handle({ ...good, csrfToken: endpoint.issueToken('session-b') }).status).toBe(403);
  });

  it('renders a hostile name as text and never returns the token', () => {
    const response = endpoint.handle(good);
    expect(response.body).not.toContain('<img');
    expect(response.body).toContain('&lt;img');
    expect(response.body).not.toContain(token);
    expect(response.body).toContain('httpOnlyCookie');
  });

  it('sends a strict CSP and no framing or sniffing loophole', () => {
    const headers = endpoint.handle(good).headers;
    expect(headers['Content-Security-Policy']).toContain('script-src');
    expect(headers['Content-Security-Policy']).not.toContain('unsafe-inline');
    expect(headers['X-Frame-Options']).toBe('DENY');
    expect(headers['X-Content-Type-Options']).toBe('nosniff');
  });

  it('maps a redirect key instead of following a raw URL', () => {
    const response = endpoint.handle(good);
    expect(JSON.parse(response.body).next).toBe('https://good.example/orders');
    const unknown = endpoint.handle({ ...good, nextKey: 'admin' });
    expect(JSON.parse(unknown.body).next).toBeNull();
  });

  it('allows a safe GET without a token', () => {
    const read = endpoint.handle({
      method: 'GET',
      sessionId: 'session-a',
      displayName: 'Alice',
    });
    expect(read.status).toBe(200);
    expect(read.headers['Access-Control-Allow-Origin']).toBeUndefined();
  });
});
