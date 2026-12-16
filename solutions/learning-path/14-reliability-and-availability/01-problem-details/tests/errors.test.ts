import { describe, expect, it } from "vitest";
import { AppError, toProblem } from "../src/errors";

describe("Exercise 1 solution — problem details with redaction", () => {
  it("gives clients a fixed body with no stack, SQL, or credential", () => {
    const result = toProblem(
      new Error("db down\nSELECT token=dummy-token-abc\napiKey=dummy-key-123"),
      "c-1"
    );

    expect(result.status).toBe(500);
    expect(result.body).toEqual({
      type: "about:blank",
      title: "Internal Server Error",
      status: 500,
      detail: "An unexpected error occurred. Quote the correlation ID.",
      correlationId: "c-1",
    });
    const body = JSON.stringify(result.body);
    expect(body).not.toContain("dummy-token-abc");
    expect(body).not.toContain("dummy-key-123");
  });

  it("redacts credential-shaped text in the internal log", () => {
    const result = toProblem(new Error("connect token=dummy-token-abc"), "c-2");

    expect(String(result.log.detail)).toContain("[REDACTED]");
    expect(String(result.log.detail)).not.toContain("dummy-token-abc");
  });

  it("uses a safe public detail for known client errors", () => {
    const result = toProblem(
      new AppError("internal note: user 42", 400, "quantity out of range"),
      "c-3"
    );

    expect(result.status).toBe(400);
    expect(result.body.detail).toBe("quantity out of range");
    expect(result.body.detail).not.toContain("user 42");
  });

  it("does not treat a 5xx AppError as safe to echo", () => {
    const result = toProblem(new AppError("secret crash detail", 500), "c-4");

    expect(result.body.detail).not.toContain("secret crash detail");
  });
});
