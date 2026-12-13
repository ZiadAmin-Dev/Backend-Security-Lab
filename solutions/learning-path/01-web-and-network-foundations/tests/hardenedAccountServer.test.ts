import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Server } from 'node:http';
import { startAccountServer } from '../src/hardenedAccountServer.js';

describe('Stage 01 challenge solution', () => {
  let server: Server;
  let url: string;

  beforeAll(async () => {
    ({ server, url } = await startAccountServer());
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  const auth = { Authorization: 'Bearer dummy-demo-token' };

  it('rejects no credentials even with the allowed Origin', async () => {
    const response = await fetch(`${url}/account`, {
      headers: { Origin: 'https://lab.example' },
    });
    expect(response.status).toBe(401);
  });

  it('rejects a wrong token', async () => {
    const response = await fetch(`${url}/account`, {
      headers: { Authorization: 'Bearer wrong-token' },
    });
    expect(response.status).toBe(401);
  });

  it('serves an authenticated non-browser client without CORS headers', async () => {
    const response = await fetch(`${url}/account`, { headers: auth });
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ balance: 100 });
    expect(response.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('uses an explicit origin with credentials for the allowed browser origin', async () => {
    const response = await fetch(`${url}/account`, {
      headers: { ...auth, Origin: 'https://lab.example' },
    });
    expect(response.status).toBe(200);
    expect(response.headers.get('access-control-allow-origin')).toBe(
      'https://lab.example',
    );
    expect(response.headers.get('access-control-allow-origin')).not.toBe('*');
    expect(response.headers.get('access-control-allow-credentials')).toBe('true');
    expect(response.headers.get('vary')).toBe('Origin');
  });

  it('does not grant browser reads to a disallowed origin', async () => {
    const response = await fetch(`${url}/account`, {
      headers: { ...auth, Origin: 'https://evil.example' },
    });
    expect(response.status).toBe(200);
    expect(response.headers.get('access-control-allow-origin')).toBeNull();
    expect(response.headers.get('access-control-allow-credentials')).toBeNull();
  });

  it('rejects state-changing methods', async () => {
    const response = await fetch(`${url}/account`, {
      method: 'POST',
      headers: auth,
    });
    expect(response.status).toBe(405);
  });
});
