import { describe, expect, it } from "vitest";
import {
  authorizePayment,
  cancelToDraft,
  confirmBooking,
  transition,
  type Booking,
} from "../src/booking";

// The rule under test: only the transitions in ALLOWED can happen.
describe("secure booking", () => {
  it("rejects a jump from draft straight to confirmed", () => {
    const booking: Booking = { id: "b-1", state: "draft" };

    expect(() => confirmBooking(booking)).toThrow("invalid transition");
    expect(booking.state).toBe("draft");
  });

  it("allows the intended sequence", () => {
    const booking: Booking = { id: "b-2", state: "draft" };

    authorizePayment(booking);
    confirmBooking(booking);

    expect(booking.state).toBe("confirmed");
  });

  it("rejects a replay of the terminal step", () => {
    const booking: Booking = { id: "b-3", state: "confirmed" };

    expect(() => confirmBooking(booking)).toThrow("invalid transition");
    expect(() => transition(booking, "draft")).toThrow("invalid transition");
  });

  it("allows cancelling back to draft before confirmation", () => {
    const booking: Booking = { id: "b-4", state: "payment_authorized" };

    cancelToDraft(booking);

    expect(booking.state).toBe("draft");
  });
});
