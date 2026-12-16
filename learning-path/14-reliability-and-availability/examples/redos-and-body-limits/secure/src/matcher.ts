// SECURE — teaching example. Cost is bounded by configuration, not by input.
export const MAX_TAG_LENGTH = 64;

export function isTagLine(input: string): boolean {
  // Reject oversized input before doing any meaningful work.
  if (input.length === 0 || input.length > MAX_TAG_LENGTH) return false;

  // One pass, no backtracking. Nice try, Bob — extra '!' just ends the scan.
  for (const character of input) {
    if (character !== "a") return false;
  }
  return true;
}

export function parseBoundedBody(raw: string, maxBytes: number): unknown {
  // Cheap byte check first; JSON.parse only runs on bounded input.
  if (Buffer.byteLength(raw, "utf8") > maxBytes) throw new Error("body too large");
  return JSON.parse(raw);
}

export class WorkGate {
  private active = 0;

  constructor(private readonly max: number) {}

  tryEnter(): boolean {
    if (this.active >= this.max) return false;
    this.active += 1;
    return true;
  }

  exit(): void {
    this.active = Math.max(0, this.active - 1);
  }

  get inUse(): number {
    return this.active;
  }
}
