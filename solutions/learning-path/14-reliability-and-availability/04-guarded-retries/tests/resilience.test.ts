import { describe, expect, it, vi } from "vitest";
import { CircuitBreaker, guardedCall, type RetryOptions } from "../src/resilience";

const opts: RetryOptions = {
  maxAttempts: 4,
  baseDelayMs: 100,
  maxDelayMs: 250,
  jitter: () => 0.5,
};

describe("Exercise 4 solution — retries behind a circuit breaker", () => {
  it("stops calling the dependency once the circuit opens", async () => {
    let time = 0;
    const breaker = new CircuitBreaker(1, 5_000, () => time);
    const dependency = vi.fn().mockRejectedValue(new Error("down"));
    const sleeps: number[] = [];

    await expect(
      guardedCall(dependency, breaker, opts, async (ms) => { sleeps.push(ms); })
    ).rejects.toThrow();

    // Only the first attempt reached the dependency. One backoff happened,
    // then the open circuit stopped further attempts and further waits.
    expect(dependency).toHaveBeenCalledTimes(1);
    expect(sleeps).toEqual([50]);
    expect(breaker.status).toBe("open");
  });

  it("caps delays while the breaker counts failures", async () => {
    let time = 0;
    const breaker = new CircuitBreaker(2, 5_000, () => time);
    const dependency = vi.fn().mockRejectedValue(new Error("down"));
    const sleeps: number[] = [];

    await expect(
      guardedCall(dependency, breaker, opts, async (ms) => { sleeps.push(ms); })
    ).rejects.toThrow();

    expect(dependency).toHaveBeenCalledTimes(2);
    expect(sleeps.length).toBe(2);
    for (const delay of sleeps) expect(delay).toBeLessThanOrEqual(250);
  });

  it("recovers on a transient failure and resets the breaker", async () => {
    let time = 0;
    const breaker = new CircuitBreaker(2, 5_000, () => time);
    const dependency = vi.fn()
      .mockRejectedValueOnce(new Error("transient"))
      .mockResolvedValueOnce("ok");

    const result = await guardedCall(dependency, breaker, opts, async () => {});

    expect(result).toBe("ok");
    expect(breaker.status).toBe("closed");
  });

  it("allows a trial after cooldown and reopens if it fails", async () => {
    let time = 0;
    const breaker = new CircuitBreaker(1, 1_000, () => time);
    const dependency = vi.fn().mockRejectedValue(new Error("down"));

    await guardedCall(dependency, breaker, opts, async () => {}).catch(() => undefined);
    expect(breaker.status).toBe("open");

    time = 1_001;
    await expect(breaker.run(dependency)).rejects.toThrow("down");
    expect(breaker.status).toBe("open");
  });
});
