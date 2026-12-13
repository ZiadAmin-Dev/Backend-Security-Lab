/**
 * Complete solution for the Stage 01 challenge exercise.
 *
 * The fictional handler trusted Origin for authorization and combined the
 * CORS wildcard with credentials. This version authenticates the caller on
 * the server, then uses an explicit origin for credentialed browser reads.
 * It binds only to 127.0.0.1 and returns dummy data.
 */

import { createServer, type Server } from 'node:http';

const ALLOWED_ORIGIN = 'https://lab.example';
const DUMMY_BALANCE = 100;

export function createAccountServer(
  env: Record<string, string | undefined> = {},
): Server {
  const expectedToken = env.LAB_DEMO_TOKEN ?? 'dummy-demo-token';

  return createServer((req, res) => {
    if (req.url !== '/account') {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }

    if (req.method !== 'GET') {
      res.writeHead(405, { 'Content-Type': 'text/plain', Allow: 'GET' });
      res.end('Method not allowed');
      return;
    }

    // Authentication is a server decision and does not depend on Origin.
    if (req.headers.authorization !== `Bearer ${expectedToken}`) {
      res.writeHead(401, { 'Content-Type': 'text/plain' });
      res.end('Unauthorized');
      return;
    }

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const origin = req.headers.origin;
    if (origin === ALLOWED_ORIGIN) {
      // Credentialed responses must name an explicit origin, never '*'.
      headers['Access-Control-Allow-Origin'] = origin;
      headers['Access-Control-Allow-Credentials'] = 'true';
      headers.Vary = 'Origin';
    }

    res.writeHead(200, headers);
    res.end(JSON.stringify({ balance: DUMMY_BALANCE }));
  });
}

export async function startAccountServer(
  env: Record<string, string | undefined> = {},
): Promise<{ server: Server; url: string }> {
  const server = createAccountServer(env);
  await new Promise<void>((resolve) =>
    server.listen(0, '127.0.0.1', () => resolve()),
  );
  const address = server.address();
  if (address === null || typeof address === 'string') {
    throw new Error('Server did not bind to a TCP port');
  }
  return { server, url: `http://127.0.0.1:${address.port}` };
}
