// A tiny in-memory store. The delay is artificial: it widens an existing
// check-then-act window so the race is deterministic in a local test.
export class MemorySeatStore {
  private _seats: number;
  private readonly delayMs: number;

  constructor(seats: number, delayMs = 0) {
    this._seats = seats;
    this.delayMs = delayMs;
  }

  get seats(): number {
    return this._seats;
  }

  private async pause(): Promise<void> {
    if (this.delayMs > 0) {
      await new Promise<void>((resolve) => setTimeout(resolve, this.delayMs));
    }
  }

  async readSeats(): Promise<number> {
    await this.pause();
    return this._seats;
  }

  async writeSeats(value: number): Promise<void> {
    await this.pause();
    this._seats = value;
  }
}
