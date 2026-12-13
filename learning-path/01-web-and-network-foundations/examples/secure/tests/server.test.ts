import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Server } from 'node:http';
import { startLabServer } from '../src/server.js';

describe('secure HTTP boundary', () => {
  let server: Server;
  let url: string;

  beforeAll(async () => {
    ({ server, url } = await startLabServer());
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  const auth = { Authorization: 'Bearer dummy-demo-token' };

  it('rejects a request with no credentials even with an allowed Origin', async () => {
    const response = await fetch(`${url}/report`, {
      headers: { Origin: 'http://127.0.0.1:3000' },
    });
    expect(response.status).toBe(401);
  });

  it('rejects a wrong token', async () => {
    const response = await fetch(`${url}/report`, {
      headers: { Authorization: 'Bearer wrong-token' },
    });
    expect(response.status).toBe(401);
  });

  it('returns data to an authenticated non-browser client', async () => {
    const response = await fetch(`${url}/report`, { headers: auth });
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ data: 'dummy-lab-data' });
  });

  it('allows browser script reads only for the allowed origin', async () => {
    const response = await fetch(`${url}/report`, {
      headers: { ...auth, Origin: 'http://127.0.0.1:3000' },
    });
    expect(response.status).toBe(200);
    expect(response.headers.get('access-control-allow-origin')).toBe(
      'http://127.0.0.1:3000',
    );
    expect(response.headers.get('vary')).toBe('Origin');
  });

  it('does not grant CORS reads to a disallowed origin, but still authorizes the client', async () => {
    const response = await fetch(`${url}/report`, {
      headers: { ...auth, Origin: 'https://evil.example' },
    });
    expect(response.status).toBe(200);
    expect(response.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('rejects state-changing methods', async () => {
    const response = await fetch(`${url}/report`, {
      method: 'POST',
      headers: auth,
    });
    expect(response.status).toBe(405);
  });
});
