import { describe, expect, it } from "vitest";
import { isTagLine, parseBoundedBody, WorkGate } from "../src/matcher";

// Rules: linear matching, bounded parsing, bounded concurrency.
describe("secure matcher and parser", () => {
  it("handles the crafted input without a timing blow-up", () => {
    const input = "a".repeat(24) + "!";

    const start = performance.now();
    expect(isTagLine(input)).toBe(false);
    const elapsed = performance.now() - start;

    expect(elapsed).toBeLessThan(50);
  });

  it("rejects input longer than the configured cap", () => {
    expect(isTagLine("a".repeat(65))).toBe(false);
    expect(isTagLine("aaa")).toBe(true);
  });

  it("rejects an oversized body before parsing it", () => {
    const huge = JSON.stringify({ blob: "x".repeat(200_000) });

    expect(() => parseBoundedBody(huge, 1_024)).toThrow("body too large");
    expect(parseBoundedBody('{"ok":true}', 1_024)).toEqual({ ok: true });
  });

  it("refuses concurrent work beyond the gate limit", () => {
    const gate = new WorkGate(2);

    expect(gate.tryEnter()).toBe(true);
    expect(gate.tryEnter()).toBe(true);
    expect(gate.tryEnter()).toBe(false);
    expect(gate.inUse).toBe(2);

    gate.exit();
    expect(gate.tryEnter()).toBe(true);
  });
});
