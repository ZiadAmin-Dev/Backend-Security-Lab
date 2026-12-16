# Lab 2 — Slow clients and timeouts

**Properties:** a caller stops waiting at a deadline; concurrent work is capped; inbound HTTP timeouts are configured.

| Version | What to look at |
|---|---|
| `vulnerable/src/timeout.ts` | No deadline, and a pool that hands out unlimited slots. |
| `secure/src/timeout.ts` | `withTimeout` races work against a cleared timer; `LimitedPool` refuses excess work; `createDemoServer` sets Node's inbound timeouts. |

Run from the stage root: `npm test examples/slow-clients-timeouts`.

Timeout and backoff tests use Vitest fake timers or injected sleeps, so they are deterministic. The ReDoS lab compares elapsed time instead.

**Which checks prove behavior, and which only inspect configuration?** The timeout, timer-cleanup, and pool-cap tests prove behavior. The `createDemoServer` test only checks that the timeout properties and `clientError` handler were set — it does not prove that a live slowloris client was dropped. To verify that, listen on `127.0.0.1` with a random port and send headers slowly; keep that in a separate integration check against a real socket.

**Reset:** no server is listened in the tests, so nothing to clean up. If you run the demo manually, call `server.close()` and stop any client sockets you opened.

**Limits:** `Promise.race` stops your wait; it does not cancel the underlying work. Use an `AbortSignal` for real cancellation. Zero values disable PostgreSQL timeouts, and defaults such as `maxSockets: Infinity` are not safe assumptions.
