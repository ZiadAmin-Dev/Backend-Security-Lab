// SECURE — teaching example. The server owns the state and the valid transitions.
export type BookingState = "draft" | "payment_authorized" | "confirmed";

export interface Booking {
  id: string;
  state: BookingState;
}

// One table for the whole workflow. Add an entry point? It still calls transition.
const ALLOWED: Record<BookingState, readonly BookingState[]> = {
  draft: ["payment_authorized"],
  payment_authorized: ["confirmed", "draft"],
  confirmed: [],
};

export function transition(booking: Booking, next: BookingState): void {
  const allowed = ALLOWED[booking.state];
  if (!allowed.includes(next)) {
    throw new Error(`invalid transition: ${booking.state} -> ${next}`);
  }
  booking.state = next;
}

export function authorizePayment(booking: Booking): void {
  transition(booking, "payment_authorized");
}

export function confirmBooking(booking: Booking): void {
  // If payment was never authorized, this throws before changing anything.
  transition(booking, "confirmed");
}

export function cancelToDraft(booking: Booking): void {
  transition(booking, "draft");
}
