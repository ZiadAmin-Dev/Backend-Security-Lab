import { describe, expect, it } from "vitest";
import { checkout } from "../src/checkout";

// These tests assert the business rule: the total is the catalog price times
// quantity. Remove the catalog lookup and they fail.
describe("secure checkout", () => {
  it("ignores client-supplied price and total fields", () => {
    const result = checkout({
      productId: "tv-42",
      quantity: 1,
      unitPrice: 0.01,
      total: 0.01,
    });

    // The attacker's numbers are dropped; the server's catalog wins.
    expect(result.totalCents).toBe(99_900);
  });

  it("multiplies by quantity from the catalog", () => {
    expect(checkout({ productId: "mug", quantity: 3 }).totalCents).toBe(3_600);
  });

  it("rejects a negative quantity — a refund in disguise", () => {
    expect(() => checkout({ productId: "tv-42", quantity: -1 })).toThrow(
      "quantity out of range"
    );
  });

  it("rejects an unknown product instead of pricing it as free", () => {
    expect(() => checkout({ productId: "does-not-exist", quantity: 1 })).toThrow(
      "unknown product"
    );
  });

  it("rejects an absurd quantity", () => {
    expect(() => checkout({ productId: "mug", quantity: 1_000 })).toThrow(
      "quantity out of range"
    );
  });
});
