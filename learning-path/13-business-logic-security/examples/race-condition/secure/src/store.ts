// SECURE — teaching example. One synchronous operation carries the condition.
export class MemorySeatStore {
  private _seats: number;

  constructor(seats: number) {
    this._seats = seats;
  }

  get seats(): number {
    return this._seats;
  }

  // No await between the check and the change. Inside one JS process these
  // statements cannot be interleaved, so the decrement is atomic here.
  tryReserve(): boolean {
    if (this._seats <= 0) return false;
    this._seats -= 1;
    return true;
  }
}
