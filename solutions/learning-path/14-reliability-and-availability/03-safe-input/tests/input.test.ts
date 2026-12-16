import { describe, expect, it } from "vitest";
import { parseLimitedJson, validateTag } from "../src/input";

describe("Exercise 3 solution — safe input processing", () => {
  it("validates tags in linear time and caps their length", () => {
    const crafted = "a".repeat(24) + "!";

    const start = performance.now();
    expect(validateTag(crafted)).toBe(false);
    expect(performance.now() - start).toBeLessThan(50);
    expect(validateTag("aaa")).toBe(true);
    expect(validateTag("a".repeat(65))).toBe(false);
  });

  it("rejects oversized bodies before parsing", () => {
    const huge = JSON.stringify({ blob: "x".repeat(200_000) });

    expect(() => parseLimitedJson(huge, 1_024)).toThrow("body too large");
  });

  it("rejects deep and wide structures that are small in bytes", () => {
    let deep: unknown = "leaf";
    for (let i = 0; i < 8; i++) deep = { child: deep };
    expect(() => parseLimitedJson(JSON.stringify(deep), 10_000)).toThrow("structure too deep");

    expect(() =>
      parseLimitedJson(JSON.stringify({ items: Array.from({ length: 60 }, () => 1) }), 10_000)
    ).toThrow("too many items");
  });

  it("accepts a small, shallow body", () => {
    expect(parseLimitedJson('{"ok":true,"n":3}', 1_024)).toEqual({ ok: true, n: 3 });
  });
});
