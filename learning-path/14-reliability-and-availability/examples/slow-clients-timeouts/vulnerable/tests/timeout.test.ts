import { afterEach, describe, expect, it, vi } from "vitest";
import { callDependency, UnboundedPool } from "../src/timeout";

afterEach(() => vi.useRealTimers());

// "Before" picture: these pass while the flaws exist.
describe("vulnerable timeout and pool — demonstrates resource holding", () => {
  it("keeps waiting long after a reasonable deadline", async () => {
    vi.useFakeTimers();
    const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

    let settled = false;
    const pending = callDependency(1_000, sleep);
    void pending.then(() => { settled = true; });

    await vi.advanceTimersByTimeAsync(500);
    await Promise.resolve();
    // Half a second in, a caller with a 100 ms deadline should be free. It is not.
    expect(settled).toBe(false);

    await vi.advanceTimersByTimeAsync(500);
    expect(await pending).toBe("ok");
  });

  it("hands out as many pool slots as callers ask for", () => {
    const pool = new UnboundedPool();

    for (let i = 0; i < 10; i++) pool.acquire();

    expect(pool.inUse).toBe(10);
  });
});
