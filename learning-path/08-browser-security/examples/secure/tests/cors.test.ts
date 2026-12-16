import { describe, expect, it } from 'vitest';
import {
  browserWouldRead,
  createCorsPolicy,
  nonBrowserClientSeesBody,
} from '../src/cors.js';

const policy = createCorsPolicy(['https://trusted.example.test'], true);

/**
 * These tests keep the two decisions apart: what the browser lets a script
 * *read*, and what the server actually did. CORS only affects the first one.
 */
describe('CORS policy', () => {
  it('sends an explicit origin with credentials and Vary', () => {
    const headers = policy.headers({
      origin: 'https://trusted.example.test',
      method: 'GET',
    });
    expect(headers['Access-Control-Allow-Origin']).toBe('https://trusted.example.test');
    expect(headers['Access-Control-Allow-Credentials']).toBe('true');
    expect(headers['Vary']).toBe('Origin');
  });

  it('sends nothing for an unknown origin', () => {
    const headers = policy.headers({ origin: 'https://evil.test', method: 'GET' });
    expect(headers['Access-Control-Allow-Origin']).toBeUndefined();
    expect(browserWouldRead(headers, true)).toBe(false);
  });

  it('refuses to combine a wildcard with credentials', () => {
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Credentials': 'true' };
    // The browser blocks this response. It does not undo the request.
    expect(browserWouldRead(headers, true)).toBe(false);
    expect(browserWouldRead({ 'Access-Control-Allow-Origin': '*' }, false)).toBe(true);
  });

  it('filters requested headers on preflight', () => {
    const headers = policy.headers({
      origin: 'https://trusted.example.test',
      method: 'OPTIONS',
      requestedHeaders: ['X-CSRF-Token', 'X-Evil'],
    });
    expect(headers['Access-Control-Allow-Headers']).toBe('X-CSRF-Token');
    expect(headers['Access-Control-Allow-Headers']).not.toContain('X-Evil');
  });

  it('does not protect the server from non-browser clients', () => {
    // A denied browser read is not a denied request. That is why Stage 06's
    // authorization still had to happen on the server.
    expect(nonBrowserClientSeesBody()).toBe(true);
  });
});
