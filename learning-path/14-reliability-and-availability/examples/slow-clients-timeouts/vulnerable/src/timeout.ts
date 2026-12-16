// VULNERABLE — teaching example only.
// There is no deadline and no limit on how many callers can hold a slot.
export async function callDependency(
  delayMs: number,
  sleep: (ms: number) => Promise<void>
): Promise<string> {
  await sleep(delayMs);
  return "ok";
}

export class UnboundedPool {
  private count = 0;

  acquire(): void {
    this.count += 1;
  }

  release(): void {
    this.count = Math.max(0, this.count - 1);
  }

  get inUse(): number {
    return this.count;
  }
}
