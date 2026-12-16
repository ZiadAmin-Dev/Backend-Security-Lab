import { describe, expect, it, vi } from "vitest";
import { CircuitBreaker, retryWithBackoff, type RetryOptions } from "../src/retry";

const opts = (jitter: () => number): RetryOptions => ({
  maxAttempts: 4,
  baseDelayMs: 100,
  maxDelayMs: 250,
  jitter,
});

describe("secure backoff", () => {
  it("caps attempts and grows delays up to the configured maximum", async () => {
    const sleeps: number[] = [];
    const sleep = async (ms: number) => { sleeps.push(ms); };
    const dependency = vi.fn().mockRejectedValue(new Error("down"));

    await expect(
      retryWithBackoff(dependency, opts(() => 0.5), sleep)
    ).rejects.toThrow("down");

    expect(dependency).toHaveBeenCalledTimes(4);
    expect(sleeps).toEqual([50, 100, 125]);
  });

  it("spreads retries when callers have different jitter", async () => {
    const first: number[] = [];
    const second: number[] = [];
    const failing = () => Promise.reject(new Error("down"));

    await retryWithBackoff(failing, opts(() => 0), async (ms) => { first.push(ms); }).catch(() => undefined);
    await retryWithBackoff(failing, opts(() => 1), async (ms) => { second.push(ms); }).catch(() => undefined);

    expect(first[0]).toBe(0);
    expect(second[0]).toBe(100);
    expect(first).not.toEqual(second);
  });

  it("returns on a later success without further delays", async () => {
    const sleeps: number[] = [];
    const dependency = vi.fn()
      .mockRejectedValueOnce(new Error("transient"))
      .mockResolvedValueOnce("ok");

    const result = await retryWithBackoff(dependency, opts(() => 1), async (ms) => { sleeps.push(ms); });

    expect(result).toBe("ok");
    expect(dependency).toHaveBeenCalledTimes(2);
    expect(sleeps).toEqual([100]);
  });
});

describe("secure circuit breaker", () => {
  it("opens after the threshold and stops calling the dependency", async () => {
    let time = 0;
    const breaker = new CircuitBreaker(2, 1_000, () => time);
    const dependency = vi.fn().mockRejectedValue(new Error("down"));

    await expect(breaker.run(dependency)).rejects.toThrow("down");
    await expect(breaker.run(dependency)).rejects.toThrow("down");
    expect(breaker.status).toBe("open");

    const callsBefore = dependency.mock.calls.length;
    await expect(breaker.run(dependency)).rejects.toThrow("circuit open");
    expect(dependency).toHaveBeenCalledTimes(callsBefore);
  });

  it("tries once after cooldown and closes on success", async () => {
    let time = 0;
    const breaker = new CircuitBreaker(2, 1_000, () => time);
    const dependency = vi.fn().mockRejectedValue(new Error("down"));

    await breaker.run(dependency).catch(() => undefined);
    await breaker.run(dependency).catch(() => undefined);
    time = 1_001;

    dependency.mockResolvedValueOnce("ok");
    expect(await breaker.run(dependency)).toBe("ok");
    expect(breaker.status).toBe("closed");
  });

  it("reopens when a half-open trial fails", async () => {
    let time = 0;
    const breaker = new CircuitBreaker(2, 1_000, () => time);
    const dependency = vi.fn().mockRejectedValue(new Error("down"));

    await breaker.run(dependency).catch(() => undefined);
    await breaker.run(dependency).catch(() => undefined);
    time = 1_001;

    await expect(breaker.run(dependency)).rejects.toThrow("down");
    expect(breaker.status).toBe("open");
  });

  it("keeps another dependency isolated while one circuit is open", async () => {
    let time = 0;
    const failing = new CircuitBreaker(1, 5_000, () => time);
    const healthy = new CircuitBreaker(1, 5_000, () => time);

    await failing.run(() => Promise.reject(new Error("down"))).catch(() => undefined);
    expect(failing.status).toBe("open");

    expect(await healthy.run(() => Promise.resolve("fine"))).toBe("fine");
    expect(healthy.status).toBe("closed");
  });
});
