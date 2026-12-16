import { describe, expect, it } from "vitest";
import { BonusService } from "../src/bonus";

describe("Exercise 3 solution — one-per-user bonus", () => {
  it("grants exactly one bonus across ten concurrent claims", async () => {
    const service = new BonusService();

    const results = await Promise.all(
      Array.from({ length: 10 }, () => service.claim("user-1", "WELCOME"))
    );

    expect(results.filter(Boolean)).toHaveLength(1);
  });

  it("allows a different bonus type for the same user", async () => {
    const service = new BonusService();

    expect(await service.claim("user-1", "WELCOME")).toBe(true);
    expect(await service.claim("user-1", "REFERRAL")).toBe(true);
    expect(await service.claim("user-1", "WELCOME")).toBe(false);
  });

  it("allows the same bonus type for a different user", async () => {
    const service = new BonusService();

    expect(await service.claim("user-1", "WELCOME")).toBe(true);
    expect(await service.claim("user-2", "WELCOME")).toBe(true);
  });
});
