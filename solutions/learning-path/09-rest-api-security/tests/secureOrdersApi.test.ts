import { describe, expect, it } from 'vitest';
import { createHmac } from 'node:crypto';
import { createSecureOrdersApi, createWebhookGate, type ApiRequest, type Identity } from '../src/secureOrdersApi.js';

const reader: Identity = { id: 'alice', tenantId: 't1', roles: ['customer'], authenticated: true };
const admin: Identity = { id: 'root', tenantId: 't1', roles: ['customer', 'tenant-admin'], authenticated: true };
const request = (overrides: Partial<ApiRequest> = {}): ApiRequest => ({
  method: 'GET', route: 'GET /api/orders', identity: reader, now: 0, ...overrides,
});

/**
 * Every test is a request a client could really send. The answer is a status
 * and a body with no internal detail.
 */
describe('Stage 09 challenge solution', () => {
  it('serves a bounded, projected read', () => {
    const response = createSecureOrdersApi().handle(request({ pageSize: 20, sort: 'created', direction: 'ASC' }));
    expect(response.status).toBe(200);
    expect(response.body.data).toHaveProperty('0.id', 'o1');
    expect(response.body.data).not.toHaveProperty('0.internalNote');
  });

  it('separates 404, 405, 401 and 403', () => {
    const api = createSecureOrdersApi();
    expect(api.handle(request({ route: 'GET /api/debug' })).status).toBe(404);
    expect(api.handle(request({ method: 'DELETE' })).status).toBe(405);
    expect(api.handle(request({ identity: undefined })).status).toBe(401);
    expect(api.handle(request({ route: 'POST /api/orders/:id/refund', method: 'POST' })).status).toBe(403);
    expect(api.handle(request({ route: 'POST /api/orders/:id/refund', identity: admin, method: 'POST' })).status).toBe(200);
  });

  it('refuses hostile query parameters and bodies', () => {
    const api = createSecureOrdersApi();
    expect(api.handle(request({ pageSize: 99999999 })).status).toBe(400);
    expect(api.handle(request({ sort: 'created_at; DROP' })).status).toBe(400);
    expect(api.handle(request({ pageSize: 100, sort: 'amount' })).status).toBe(400);
    expect(api.handle(request({
      method: 'POST', route: 'POST /api/orders/:id/refund', identity: admin,
      contentType: 'application/json', body: { note: 'ok', role: 'admin' },
    })).status).toBe(400);
  });

  it('rate limits one client without starving another', () => {
    const api = createSecureOrdersApi();
    for (let i = 0; i < 5; i++) expect(api.handle(request({ now: i })).status).toBe(200);
    expect(api.handle(request({ now: 5 })).status).toBe(429);
    expect(api.handle(request({ identity: { ...reader, id: 'bob' }, now: 5 })).status).toBe(200);
  });

  it('returns generic errors with no internals', () => {
    const response = createSecureOrdersApi().handle(request({ sort: 'x' }));
    expect(response.status).toBe(400);
    expect(JSON.stringify(response.body)).not.toContain('stack');
    expect(response.body.error).toBe('Invalid request');
  });

  it('verifies webhooks and ignores replays', () => {
    const secret = 'lab-secret';
    const gate = createWebhookGate(secret, 300);
    const raw = '{"id":"evt-1"}';
    const signed = (ts: number, id = 'evt-1') => ({
      method: 'POST', rawBody: raw, timestamp: ts, eventId: id,
      signature: createHmac('sha256', secret).update(`${ts}.${raw}`).digest('hex'),
    });
    expect(gate.receive(signed(1000), 1000)).toBe(200);
    expect(gate.receive(signed(1000), 1000)).toBe(200);
    expect(gate.processedCount()).toBe(1);
    expect(gate.receive({ ...signed(1000), signature: 'forged' }, 1000)).toBe(401);
    expect(gate.receive(signed(1000 - 1000), 1000)).toBe(401);
  });
});


