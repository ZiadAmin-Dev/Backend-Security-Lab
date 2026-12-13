/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * A local HTTP server that treats the browser's Origin header as if it were
 * an access control decision. It listens only on 127.0.0.1 and returns dummy
 * data. Do not deploy, expose, or connect it to real systems.
 */

import { createServer, type Server } from 'node:http';

const ALLOWED_ORIGIN = 'http://127.0.0.1:3000';
const DUMMY_DATA = 'dummy-lab-data';

export function createLabServer(): Server {
  return createServer((req, res) => {
    if (req.url !== '/report') {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }

    const origin = req.headers.origin;

    // Flaw: Origin is client-supplied and absent on many non-browser requests.
    // When it is missing, the check is skipped entirely.
    if (origin !== undefined && origin !== ALLOWED_ORIGIN) {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      res.end('Forbidden');
      return;
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (origin !== undefined) {
      headers['Access-Control-Allow-Origin'] = origin;
    }

    // Flaw: no authentication or authorization check before returning data.
    res.writeHead(200, headers);
    res.end(JSON.stringify({ data: DUMMY_DATA }));
  });
}

export async function startLabServer(): Promise<{ server: Server; url: string }> {
  const server = createLabServer();
  await new Promise<void>((resolve) =>
    server.listen(0, '127.0.0.1', () => resolve()),
  );
  const address = server.address();
  if (address === null || typeof address === 'string') {
    throw new Error('Server did not bind to a TCP port');
  }
  return { server, url: `http://127.0.0.1:${address.port}` };
}
