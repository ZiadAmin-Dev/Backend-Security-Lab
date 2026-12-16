import { describe, expect, it } from "vitest";
import { DatabaseFailure, handle } from "../src/errors";

// "Before" picture: this passes while the leak exists.
describe("vulnerable error handler — demonstrates information disclosure", () => {
  it("returns SQL, stack and a credential to the client", () => {
    const result = handle(() => {
      throw new DatabaseFailure(
        "connection refused",
        "SELECT * FROM cards WHERE token='dummy-token-abc'",
        "dummy-api-key-123"
      );
    });

    const body = JSON.stringify(result.body);
    expect(body).toContain("dummy-token-abc");
    expect(body).toContain("dummy-api-key-123");
    expect(body).toContain("errors.ts");
  });
});
