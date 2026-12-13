/**
 * Secure HTTP boundary for Stage 01.
 *
 * Authentication and authorization are enforced by the server. CORS headers
 * only tell a browser whether script code may read the response; they are not
 * an access control mechanism. The server listens only on 127.0.0.1.
 */

import { createServer, type Server } from 'node:http';

const ALLOWED_ORIGIN = 'http://127.0.0.1:3000';
const DUMMY_DATA = 'dummy-lab-data';

export function createLabServer(
  env: Record<string, string | undefined> = {},
): Server {
  const expectedToken = env.LAB_DEMO_TOKEN ?? 'dummy-demo-token';

  return createServer((req, res) => {
    if (req.url !== '/report') {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }

    if (req.method !== 'GET') {
      res.writeHead(405, { 'Content-Type': 'text/plain', Allow: 'GET' });
      res.end('Method not allowed');
      return;
    }

    // The server, not the browser, decides whether the caller may read data.
    if (req.headers.authorization !== `Bearer ${expectedToken}`) {
      res.writeHead(401, { 'Content-Type': 'text/plain' });
      res.end('Unauthorized');
      return;
    }

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const origin = req.headers.origin;
    if (origin === ALLOWED_ORIGIN) {
      headers['Access-Control-Allow-Origin'] = origin;
      headers.Vary = 'Origin';
    }

    res.writeHead(200, headers);
    res.end(JSON.stringify({ data: DUMMY_DATA }));
  });
}

export async function startLabServer(
  env: Record<string, string | undefined> = {},
): Promise<{ server: Server; url: string }> {
  const server = createLabServer(env);
  await new Promise<void>((resolve) =>
    server.listen(0, '127.0.0.1', () => resolve()),
  );
  const address = server.address();
  if (address === null || typeof address === 'string') {
    throw new Error('Server did not bind to a TCP port');
  }
  return { server, url: `http://127.0.0.1:${address.port}` };
}
