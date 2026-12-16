// SECURE — teaching example. A deadline and a hard cap on concurrent work.
import * as http from "node:http";

export class TimeoutError extends Error {
  constructor() {
    super("operation timed out");
    this.name = "TimeoutError";
  }
}

export async function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      work,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new TimeoutError()), ms);
      }),
    ]);
  } finally {
    // A fast result must not leave a live timer behind.
    if (timer !== undefined) clearTimeout(timer);
  }
}

export class LimitedPool {
  private active = 0;

  constructor(private readonly max: number) {}

  // Reject fast. An unbounded wait queue still holds caller resources.
  tryAcquire(): boolean {
    if (this.active >= this.max) return false;
    this.active += 1;
    return true;
  }

  release(): void {
    this.active = Math.max(0, this.active - 1);
  }

  get inUse(): number {
    return this.active;
  }
}

// Manual demo only. Call listen(0, "127.0.0.1") to try it locally, then close().
export function createDemoServer(): http.Server {
  const server = http.createServer((_req, res) => res.end("ok"));

  // Configuration, not proof: a real slow-sender test needs a live socket.
  server.headersTimeout = 5_000;
  server.requestTimeout = 10_000;
  server.timeout = 15_000;
  server.keepAliveTimeout = 3_000;
  server.maxRequestsPerSocket = 100;

  // Without this handler, a malformed or abandoned socket can crash the process.
  server.on("clientError", (_error, socket) => {
    socket.end("HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n");
  });

  return server;
}
