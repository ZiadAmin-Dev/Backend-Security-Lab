import { describe, expect, it } from "vitest";
import { approve, submit, type Document } from "../src/approval";

function draft(): Document {
  return { state: "draft", authorId: "author" };
}

describe("Exercise 2 solution — approval workflow", () => {
  it("refuses the author's own approval", () => {
    const doc = draft();
    submit(doc);
    expect(() => approve(doc, "author")).toThrow("cannot approve own request");
    expect(doc.state).toBe("review_a");
  });

  it("requires reviewer A then reviewer B", () => {
    const doc = draft();
    submit(doc);
    approve(doc, "alice");
    expect(doc.state).toBe("review_b");
    approve(doc, "bob");
    expect(doc.state).toBe("approved");
  });

  it("refuses the same reviewer in both slots", () => {
    const doc = draft();
    submit(doc);
    approve(doc, "alice");
    expect(() => approve(doc, "alice")).toThrow("same reviewer twice");
    expect(doc.state).toBe("review_b");
  });

  it("refuses to approve from draft", () => {
    expect(() => approve(draft(), "alice")).toThrow("invalid transition");
  });

  it("keeps approved terminal", () => {
    const doc = draft();
    submit(doc);
    approve(doc, "alice");
    approve(doc, "bob");
    expect(() => approve(doc, "carol")).toThrow("workflow is terminal");
    expect(() => submit(doc)).toThrow("cannot resubmit");
  });
});
