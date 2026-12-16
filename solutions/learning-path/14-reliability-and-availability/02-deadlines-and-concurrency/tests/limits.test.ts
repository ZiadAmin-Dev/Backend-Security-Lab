import { afterEach, describe, expect, it, vi } from "vitest";
import { BoundedConcurrency, DeadlineExceeded, withDeadline } from "../src/limits";

afterEach(() => vi.useRealTimers());

describe("Exercise 2 solution — deadlines and bounded concurrency", () => {
  it("rejects when the deadline passes", async () => {
    vi.useFakeTimers();
    const pending = new Promise<string>(() => {});
    const assertion = expect(withDeadline(pending, 500)).rejects.toThrow(DeadlineExceeded);

    await vi.advanceTimersByTimeAsync(500);
    await assertion;
  });

  it("clears the timer after a fast success", async () => {
    vi.useFakeTimers();

    expect(await withDeadline(Promise.resolve("ok"), 500)).toBe("ok");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("never runs more than max work functions concurrently", async () => {
    const limiter = new BoundedConcurrency(2);
    let release!: () => void;
    const hold = new Promise<void>((resolve) => { release = resolve; });
    const work = vi.fn(async () => { await hold; return "done"; });

    const first = limiter.run(work);
    const second = limiter.run(work);
    const extra = limiter.run(work).catch((error: Error) => error.message);

    expect(await extra).toBe("capacity exceeded");
    expect(work).toHaveBeenCalledTimes(2);

    release();
    expect(await Promise.all([first, second])).toEqual(["done", "done"]);
    expect(limiter.inUse).toBe(0);
  });

  it("releases the slot when work throws", async () => {
    const limiter = new BoundedConcurrency(1);

    await expect(limiter.run(() => Promise.reject(new Error("boom")))).rejects.toThrow("boom");
    expect(limiter.inUse).toBe(0);
    expect(await limiter.run(() => Promise.resolve("ok"))).toBe("ok");
  });
});
