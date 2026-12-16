// VULNERABLE — teaching example only. Never use this in a real service.
// The browser sent us a price and a total. We treat both as facts.
export interface CheckoutInput {
  productId: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export function checkout(input: CheckoutInput): { total: number } {
  // This check looks responsible, but it says nothing about the money.
  if (!Number.isInteger(input.quantity) || input.quantity <= 0) {
    throw new Error("invalid quantity");
  }

  // Here is the flaw: the charge is the number the caller handed us.
  // What stops Bob from editing total in his browser? Nothing.
  return { total: input.total };
}
