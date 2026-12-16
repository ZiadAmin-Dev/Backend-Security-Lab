import { describe, expect, it } from "vitest";
import { priceCheckout, type CheckoutInput } from "../src/checkout";

describe("Exercise 1 solution — coupon and quantity", () => {
  it("ignores an attacker's coupons array; there is only one coupon slot", () => {
    const attackerInput = {
      productId: "mug",
      quantity: 2,
      userId: "u1",
      coupons: ["WELCOME", "SAVE5"],
    } as unknown as CheckoutInput;

    // Without a recognized coupon field, no discount can be stacked.
    expect(priceCheckout(attackerInput, new Set())).toBe(2_400);
  });

  it("applies a server-defined percentage discount", () => {
    const used = new Set<string>();
    expect(
      priceCheckout({ productId: "mug", quantity: 2, coupon: "WELCOME", userId: "u2" }, used)
    ).toBe(2_160);
    expect(used.has("u2:WELCOME")).toBe(true);
  });

  it("applies a server-defined fixed discount", () => {
    expect(
      priceCheckout(
        { productId: "mug", quantity: 2, coupon: "SAVE5", userId: "u3" },
        new Set()
      )
    ).toBe(1_900);
  });

  it("refuses a second use of the same coupon by the same user", () => {
    const used = new Set<string>();
    const input: CheckoutInput = {
      productId: "mug",
      quantity: 1,
      coupon: "SAVE5",
      userId: "u4",
    };

    expect(priceCheckout(input, used)).toBe(700);
    expect(() => priceCheckout(input, used)).toThrow("coupon already used");
  });

  it("rejects unknown coupons and out-of-range quantities", () => {
    expect(() =>
      priceCheckout(
        { productId: "mug", quantity: 1, coupon: "FREE", userId: "u5" },
        new Set()
      )
    ).toThrow("unknown coupon");
    expect(() =>
      priceCheckout({ productId: "mug", quantity: 0, userId: "u5" }, new Set())
    ).toThrow("quantity out of range");
  });
});
