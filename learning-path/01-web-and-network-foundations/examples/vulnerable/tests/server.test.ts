import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Server } from 'node:http';
import { startLabServer } from '../src/server.js';

/**
 * These tests document the insecure behavior. They are evidence of the flaw,
 * not a claim that the vulnerable server is safe.
 */
describe('vulnerable HTTP boundary (intentional weaknesses)', () => {
  let server: Server;
  let url: string;

  beforeAll(async () => {
    ({ server, url } = await startLabServer());
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('returns sensitive data with no Origin and no credentials', async () => {
    const response = await fetch(`${url}/report`);
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ data: 'dummy-lab-data' });
  });

  it('returns data for a non-browser client that sets an allowed Origin', async () => {
    const response = await fetch(`${url}/report`, {
      headers: { Origin: 'http://127.0.0.1:3000' },
    });
    expect(response.status).toBe(200);
    expect(response.headers.get('access-control-allow-origin')).toBe(
      'http://127.0.0.1:3000',
    );
  });

  it('blocks a disallowed Origin with a 403', async () => {
    const response = await fetch(`${url}/report`, {
      headers: { Origin: 'https://evil.example' },
    });
    expect(response.status).toBe(403);
  });
});
