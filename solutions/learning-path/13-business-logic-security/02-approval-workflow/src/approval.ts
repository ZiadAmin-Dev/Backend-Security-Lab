// SOLUTION 2 — complete corrected code for Exercise 2.
export type State = "draft" | "review_a" | "review_b" | "approved";

export interface Document {
  state: State;
  authorId: string;
  firstReviewer?: string;
}

export function submit(doc: Document): void {
  if (doc.state !== "draft") throw new Error("cannot resubmit");
  doc.state = "review_a";
}

export function approve(doc: Document, approverId: string): void {
  // Contextual authorization: the general right to approve is not enough.
  if (approverId === doc.authorId) throw new Error("cannot approve own request");

  switch (doc.state) {
    case "draft":
      throw new Error("invalid transition: draft cannot approve");
    case "review_a":
      // Record who went first so the second slot cannot be taken by them.
      doc.firstReviewer = approverId;
      doc.state = "review_b";
      return;
    case "review_b":
      if (doc.firstReviewer === approverId) throw new Error("same reviewer twice");
      doc.state = "approved";
      return;
    case "approved":
      throw new Error("workflow is terminal");
  }
}
