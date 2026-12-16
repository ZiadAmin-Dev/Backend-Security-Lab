import { afterEach, describe, expect, it, vi } from "vitest";
import { createDemoServer, LimitedPool, TimeoutError, withTimeout } from "../src/timeout";

afterEach(() => vi.useRealTimers());

// Rules: stop waiting on time, clear timers, and refuse work beyond capacity.
describe("secure timeout and pool", () => {
  it("rejects when the deadline passes", async () => {
    vi.useFakeTimers();
    const pending = new Promise<string>(() => { /* silent dependency */ });
    const assertion = expect(withTimeout(pending, 1_000)).rejects.toThrow(TimeoutError);

    await vi.advanceTimersByTimeAsync(1_000);
    await assertion;
  });

  it("clears the timer when work finishes first", async () => {
    vi.useFakeTimers();

    expect(await withTimeout(Promise.resolve("ok"), 1_000)).toBe("ok");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("refuses pool work beyond the cap and frees slots on release", () => {
    const pool = new LimitedPool(2);

    expect(pool.tryAcquire()).toBe(true);
    expect(pool.tryAcquire()).toBe(true);
    expect(pool.tryAcquire()).toBe(false);
    expect(pool.inUse).toBe(2);

    pool.release();
    expect(pool.tryAcquire()).toBe(true);
  });

  // Configuration-only check: it proves the demo server is configured,
  // NOT that a real slow client was actually dropped.
  it("configures inbound HTTP timeouts and a clientError handler", () => {
    const server = createDemoServer();

    expect(server.headersTimeout).toBe(5_000);
    expect(server.requestTimeout).toBe(10_000);
    expect(server.timeout).toBe(15_000);
    expect(server.keepAliveTimeout).toBe(3_000);
    expect(server.maxRequestsPerSocket).toBe(100);
    expect(server.listenerCount("clientError")).toBe(1);
  });
});
