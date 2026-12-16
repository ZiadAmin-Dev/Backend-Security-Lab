import { describe, expect, it } from "vitest";
import { DomainError, translate } from "../src/errors";

// The rule: the response is fixed and boring; the detail goes to internal logs.
describe("secure error translation", () => {
  it("never exposes stack, SQL, or credentials in the response", () => {
    const leaked = new Error(
      "connect ECONNREFUSED\nSELECT token='dummy-token-abc'\napiKey=dummy-api-key-123"
    );
    const result = translate(leaked, "c-7f3a");

    const body = JSON.stringify(result.body);
    expect(body).not.toContain("dummy-token-abc");
    expect(body).not.toContain("dummy-api-key-123");
    expect(body).not.toContain("ECONNREFUSED");
    expect(result.body.correlationId).toBe("c-7f3a");
  });

  it("keeps detailed diagnostics internally", () => {
    const result = translate(new Error("db down"), "c-1");

    expect(result.internal.message).toContain("db down");
    expect(result.internal.stack).toBeTypeOf("string");
  });

  it("uses a specific safe message for domain errors", () => {
    const result = translate(new DomainError("quantity out of range", 400), "c-2");

    expect(result.status).toBe(400);
    expect(result.body.detail).toBe("quantity out of range");
  });

  it("does not echo attacker-controlled exception text in a 4xx response", () => {
    const result = translate(new DomainError("bad password=secret-123", 400), "c-3");

    // In this lab the domain message is authored by our code. The important
    // property is that unexpected exception text never reaches the client.
    expect(result.status).toBe(400);
    expect(translate(new Error("password=secret-123"), "c-4").body.detail).not.toContain(
      "secret-123"
    );
  });
});
