// SECURE — teaching example. The catalog is server-owned data the client cannot edit.
const CATALOG_CENTS: Record<string, number> = {
  "tv-42": 99_900,
  mug: 1_200,
};

export interface CheckoutResult {
  totalCents: number;
}

export function checkout(input: unknown): CheckoutResult {
  if (typeof input !== "object" || input === null) {
    throw new Error("invalid body");
  }
  const body = input as Record<string, unknown>;

  if (typeof body.productId !== "string") throw new Error("invalid product");
  if (typeof body.quantity !== "number" || !Number.isInteger(body.quantity)) {
    throw new Error("invalid quantity");
  }

  const price = CATALOG_CENTS[body.productId];
  // A missing key is undefined. Never let an unknown id default to free.
  if (price === undefined) throw new Error("unknown product");

  if (body.quantity < 1 || body.quantity > 10) {
    throw new Error("quantity out of range");
  }

  // We rebuild the input from only the fields we asked for. The attacker's
  // unitPrice and total are left behind before they can reach the charge.
  return { totalCents: price * body.quantity };
}
