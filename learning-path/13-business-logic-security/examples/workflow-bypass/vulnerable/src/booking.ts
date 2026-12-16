// VULNERABLE — teaching example only.
// The UI walks the user through draft → payment_authorized → confirmed.
// The API never checks where the user actually is in that flow.
export type BookingState = "draft" | "payment_authorized" | "confirmed";

export interface Booking {
  id: string;
  state: BookingState;
}

export function authorizePayment(booking: Booking): void {
  booking.state = "payment_authorized";
}

export function confirmBooking(booking: Booking): void {
  // No look at booking.state. Anyone can jump here, and anyone can call it twice.
  booking.state = "confirmed";
}
