import { describe, expect, it } from "vitest";
import { isTagLine, parseBody } from "../src/matcher";

// "Before" picture: demonstrates the cost and the missing size limit.
describe("vulnerable matcher and parser", () => {
  it("spends far more time than a linear check on crafted input", () => {
    const input = "a".repeat(24) + "!";

    const startSlow = performance.now();
    expect(isTagLine(input)).toBe(false);
    const slow = performance.now() - startSlow;

    const startFast = performance.now();
    expect(/^a+$/.test(input)).toBe(false);
    const fast = performance.now() - startFast;

    // Timing is a demonstration on this machine, not a complexity proof.
    expect(slow).toBeGreaterThan(fast * 3);
  });

  it("accepts a body far larger than any service should parse", () => {
    const huge = JSON.stringify({ blob: "x".repeat(200_000) });

    expect(() => parseBody(huge)).not.toThrow();
  });
});
