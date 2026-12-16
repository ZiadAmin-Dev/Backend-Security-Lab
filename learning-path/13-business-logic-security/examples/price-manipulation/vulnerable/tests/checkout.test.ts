import { describe, expect, it } from "vitest";
import { checkout } from "../src/checkout";

// This suite demonstrates the bug on purpose. It passes while the flaw exists
// and is the "before" picture you compare with secure/tests.
describe("vulnerable checkout — demonstrates price manipulation", () => {
  it("charges one cent for a television because the client said so", () => {
    const result = checkout({
      productId: "tv-42",
      quantity: 1,
      unitPrice: 0.01,
      total: 0.01,
    });

    // A television costs 999.00 in the catalog. The server never looks it up.
    expect(result.total).toBe(0.01);
  });
});
