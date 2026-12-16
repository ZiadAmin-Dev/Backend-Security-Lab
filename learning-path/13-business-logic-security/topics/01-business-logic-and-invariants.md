# 01 — Business Logic and Invariants

## 1. The problem

Imagine a checkout API. The client sends a product ID, a quantity, a `unitPrice`, and a `total`. Every field is syntactically valid: the ID exists, the quantity is a positive integer, the numbers are well formed. A scanner reports nothing. But the server copies `total` from the request into the payment charge. A customer changes `unitPrice` to `0.01` in the browser and pays one cent for a television.

Nothing was injected. No parser failed. The code did exactly what the developer told it to do — the developer told it to trust the client. That is a business logic flaw.

The same shape appears elsewhere: a user calls the "payment complete" endpoint without paying, a coupon meant for one use is applied five times, or a referral bonus is claimed by referring yourself through a second account.

## 2. The concept

A **business invariant** is a statement that must always be true for the business to work:

- "The amount charged equals the catalog price times the quantity, minus discounts the server approved."
- "An order reaches `confirmed` only after payment was authorized."
- "A coupon is redeemed at most once per user."
- "A user cannot approve their own request."

Business logic security is the practice of finding these statements, identifying the code that enforces them, and testing that the statement survives hostile use. OWASP calls this threat modeling *from the business process*: ask what a dishonest user could do while staying inside the letter of the rules, not what an attacker could inject.

The root cause is almost always an assumption:

- The client will follow the intended sequence of steps.
- A value the UI does not let the user edit is trustworthy.
- A field set in a previous response will come back unchanged.
- A coupon code is hard to guess, so it will not be replayed.

Every one of those assumptions is false at the HTTP layer. Hidden fields, disabled inputs, and JavaScript-computed values are all attacker-controlled.

### State machines

A workflow is a set of states plus the transitions allowed between them. For a booking:

```
draft ──▶ payment_authorized ──▶ confirmed
  ▲              │
  └──────────────┘   (cancel back to draft)
```

`confirmed` is terminal. From `confirmed` there is no valid transition. A state machine stored on the server turns "the UI hides this button" into "the server rejects this request." The UI can still guide the user; it must not be the enforcement point.

### Server-derived values

If a value influences price, access, ownership, or state, recompute it from trusted data. Accept identifiers and quantities; look up prices yourself. Accept a coupon code; validate and apply the discount yourself. Take identity and role from the session or token, never from the request body.

## 3. Vulnerable code

```ts
// vulnerable — never copy this into a real service
interface CheckoutInput {
  productId: string;
  quantity: number;
  unitPrice: number; // attacker-controlled
  total: number;     // attacker-controlled
}

export function checkout(input: CheckoutInput): { total: number } {
  if (input.quantity <= 0) throw new Error("bad quantity");
  return { total: input.total };
}
```

The check on `quantity` is real but irrelevant. The attacker sends `unitPrice: 0.01, total: 0.01` for a television that costs 999.00. The function returns `0.01` and the payment layer charges it. Input validation passed; the business rule did not exist.

The vulnerable booking flow has the same weakness in a different form:

```ts
export function confirm(booking: { state: string }): void {
  booking.state = "confirmed"; // no check on the current state
}
```

A request can jump from `draft` straight to `confirmed`, or confirm an already-confirmed booking a second time. The UI would never offer those actions, but an HTTP client does not have a UI.

**Impact.** Direct financial loss, free services, inflated loyalty balances, and audits that cannot reconstruct what happened because the server recorded the attacker's numbers as if they were the business's numbers.

## 4. Secure solution

```ts
// secure — the catalog is server-owned data
const CATALOG_CENTS: Record<string, number> = {
  "tv-42": 99_900,
  mug: 1_200,
};

export function checkout(input: unknown): { totalCents: number } {
  if (typeof input !== "object" || input === null) throw new Error("invalid body");
  const body = input as Record<string, unknown>;
  if (typeof body.productId !== "string") throw new Error("invalid product");
  if (typeof body.quantity !== "number" || !Number.isInteger(body.quantity)) {
    throw new Error("invalid quantity");
  }

  const price = CATALOG_CENTS[body.productId];
  if (price === undefined) throw new Error("unknown product");
  if (body.quantity < 1 || body.quantity > 10) throw new Error("quantity out of range");

  // We rebuild the object from the two fields we asked for. Extra fields such as
  // unitPrice and total are dropped before they can reach the charge.
  return { totalCents: price * body.quantity };
}
```

Two changes matter. First, the price comes from `CATALOG_CENTS`, which the client cannot edit. Second, the function reconstructs the input from named fields, so attacker-supplied extras do not flow into the result. Range checks still matter: a quantity of `-5` is a negative charge, and a huge quantity can exhaust stock.

For the workflow, put the allowed transitions in one place and check every request against the stored state:

```ts
type State = "draft" | "payment_authorized" | "confirmed";
const ALLOWED: Record<State, readonly State[]> = {
  draft: ["payment_authorized"],
  payment_authorized: ["confirmed", "draft"],
  confirmed: [],
};

export function transition(booking: { state: State }, next: State): void {
  if (!ALLOWED[booking.state].includes(next)) throw new Error("invalid transition");
  booking.state = next;
}
```

Now `draft → confirmed` is rejected, and a second `confirm` on `confirmed` is rejected too. The check lives next to the operation it guards, so a new entry point cannot quietly skip it.

## 5. Verification

The [price manipulation lab](../examples/price-manipulation/README.md) sends a forged `unitPrice` and `total` to both versions. The vulnerable test shows a one-cent television; the secure test shows 99,900 cents. The [workflow lab](../examples/workflow-bypass/README.md) calls `confirm` from `draft` and twice in a row; the secure version rejects both.

Run from the stage root:

```bash
npm install
npm test
```

The tests prove the rules, not the implementation: they attempt the forbidden action and assert rejection. They do **not** prove that your catalog data is correct, that the UI is well designed, or that other endpoints enforce the same rules. For that, keep an inventory of every entry point that can trigger a sensitive operation and check each one.

### Key takeaways

- Client-supplied price, discount, identity, and role fields are input, never truth.
- Write invariants in plain English before writing code, then name the enforcing code.
- Enforce workflows with a server-side state machine, including terminal states and replays.
- Validate business meaning (ranges and legal combinations), not just format.
- A clean scanner report says nothing about whether business rules hold.

### References

- [OWASP Business Logic Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Business_Logic_Security_Cheat_Sheet.html) — "Always Re-derive Security-relevant Values Server-side" and "Enforce Workflows as Explicit State Machines".
- [OWASP Transaction Authorization Cheat Sheet, §2.5](https://cheatsheetseries.owasp.org/cheatsheets/Transaction_Authorization_Cheat_Sheet.html) — control which state transitions are allowed.
