import { describe, expect, it } from "vitest";
import {
  confirmBooking,
  type Booking,
} from "../src/booking";

// A "before" picture: these tests pass because the workflow is not enforced.
describe("vulnerable booking — demonstrates workflow bypass", () => {
  it("confirms a booking that never had payment authorized", () => {
    const booking: Booking = { id: "b-1", state: "draft" };

    confirmBooking(booking);

    expect(booking.state).toBe("confirmed");
  });

  it("accepts a second confirmation with no complaint", () => {
    const booking: Booking = { id: "b-2", state: "confirmed" };

    expect(() => confirmBooking(booking)).not.toThrow();
  });
});
