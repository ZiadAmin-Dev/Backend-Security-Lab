import { describe, expect, it, vi } from "vitest";
import { retryImmediately } from "../src/retry";

// "Before" picture: retries multiply load on a struggling dependency.
describe("vulnerable retries — demonstrates a retry storm", () => {
  it("hits a failing dependency three times per caller", async () => {
    const dependency = vi.fn().mockRejectedValue(new Error("down"));

    await expect(retryImmediately(dependency)).rejects.toThrow("down");

    expect(dependency).toHaveBeenCalledTimes(3);
  });

  it("multiplies calls when many callers fail together", async () => {
    const dependency = vi.fn().mockRejectedValue(new Error("down"));

    await Promise.all(
      Array.from({ length: 50 }, () =>
        retryImmediately(dependency).catch(() => undefined)
      )
    );

    expect(dependency).toHaveBeenCalledTimes(150);
  });
});
