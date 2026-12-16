// SOLUTION 1 — complete corrected code for Exercise 1.
// Prices and discounts are server-owned. The caller only supplies identifiers.
const CATALOG_CENTS: Record<string, number> = {
  "tv-42": 99_900,
  mug: 1_200,
};

interface Coupon {
  readonly cents: number;
  readonly percent: number;
}

const COUPONS: Record<string, Coupon> = {
  WELCOME: { cents: 0, percent: 10 },
  SAVE5: { cents: 500, percent: 0 },
};

export interface CheckoutInput {
  productId: string;
  quantity: number;
  coupon?: string; // one field — there is no second slot to stack into
  userId: string;
}

export function priceCheckout(
  input: CheckoutInput,
  usedCoupons: Set<string>
): number {
  const price = CATALOG_CENTS[input.productId];
  if (price === undefined) throw new Error("unknown product");

  if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 10) {
    throw new Error("quantity out of range");
  }

  const subtotal = price * input.quantity;
  if (input.coupon === undefined) return subtotal;

  const coupon = COUPONS[input.coupon];
  if (coupon === undefined) throw new Error("unknown coupon");

  const key = `${input.userId}:${input.coupon}`;
  // Nice try, Bob — reusing the code is refused before any discount is made.
  if (usedCoupons.has(key)) throw new Error("coupon already used");
  usedCoupons.add(key);

  const discount =
    coupon.cents > 0 ? coupon.cents : Math.floor((subtotal * coupon.percent) / 100);
  return subtotal - discount;
}
