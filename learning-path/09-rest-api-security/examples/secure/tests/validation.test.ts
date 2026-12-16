import { describe, expect, it } from 'vitest';
import { error, projectResponse, requiresAuth, validateRequest } from '../src/validation.js';

/** Each test sends a request a client could really make. The answer is a status. */
describe('API request and response validation', () => {
  it('uses method, media type and size status codes correctly', () => {
    expect(validateRequest({ method: 'PATCH' })?.status).toBe(405);
    expect(validateRequest({ method: 'POST', contentType: 'text/plain', body: { term: 'x' } })?.status).toBe(415);
    expect(validateRequest({ method: 'POST', contentType: 'application/json', body: { term: 'x'.repeat(5000) } })?.status).toBe(413);
  });

  it('refuses unexpected fields in a strict body', () => {
    expect(validateRequest({ method: 'POST', contentType: 'application/json', body: { term: 'x', role: 'admin' } })?.status).toBe(400);
    expect(validateRequest({ method: 'POST', contentType: 'application/json', body: { term: 'x' } })).toBeNull();
  });

  it('projects the response instead of returning the stored record', () => {
    const view = projectResponse({ id: 'o1', status: 'paid', amountCents: 100, internalNote: 'fraud review' });
    expect(view).not.toHaveProperty('internalNote');
    expect(view).toEqual({ id: 'o1', status: 'paid', amountCents: 100 });
  });

  it('keeps errors generic and 401 distinct from 403', () => {
    // The helper accepts no message, so a stack trace cannot leak by accident.
    expect(error(500).body.error).toBe('Request failed');
    expect(error(401).body.error).toBe('Authentication required');
    expect(requiresAuth(401)).toBe(true);
    expect(requiresAuth(403)).toBe(false);
  });
});
