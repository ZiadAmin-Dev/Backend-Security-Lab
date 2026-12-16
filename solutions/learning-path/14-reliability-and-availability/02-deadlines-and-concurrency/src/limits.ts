// SOLUTION 2 — complete corrected code for Exercise 2.
export class DeadlineExceeded extends Error {
  constructor() {
    super("deadline exceeded");
    this.name = "DeadlineExceeded";
  }
}

export async function withDeadline<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      work,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new DeadlineExceeded()), ms);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

export class BoundedConcurrency {
  private active = 0;

  constructor(private readonly max: number) {}

  async run<T>(work: () => Promise<T>): Promise<T> {
    if (this.active >= this.max) throw new Error("capacity exceeded");

    this.active += 1;
    try {
      // The slot is held across the await, so no other caller can exceed max.
      return await work();
    } finally {
      // A throwing work function must not leak the slot.
      this.active -= 1;
    }
  }

  get inUse(): number {
    return this.active;
  }
}
