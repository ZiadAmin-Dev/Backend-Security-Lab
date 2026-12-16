// SECURE — teaching example. Deduplication and quotas are separate controls.
export interface WebhookEvent {
  id: string;
  amountCents: number;
  tenantId: string;
  userId: string;
}

export type HandleResult =
  | { status: "processed" }
  | { status: "duplicate" }
  | { status: "quota_exceeded" };

export class WebhookProcessor {
  private readonly seen = new Set<string>();
  private readonly results = new Map<string, string>();
  private readonly counts = new Map<string, number>();

  constructor(private readonly quotaLimit: number) {}

  handle(event: WebhookEvent): HandleResult {
    // Check the key first: a retry should not spend a second quota slot.
    // No await between check and add, so concurrent deliveries cannot both win.
    if (this.seen.has(event.id)) return { status: "duplicate" };

    // The bucket includes tenant AND user, so allowances cannot leak across
    // tenants or between users.
    const bucket = `${event.tenantId}:${event.userId}`;
    const used = this.counts.get(bucket) ?? 0;
    if (used >= this.quotaLimit) return { status: "quota_exceeded" };

    // Mark before any external call. In production this is a durable insert
    // with a UNIQUE constraint and a "processing" state.
    this.seen.add(event.id);
    this.counts.set(bucket, used + 1);
    this.results.set(event.id, `charged-${event.amountCents}`);
    return { status: "processed" };
  }

  get chargeCount(): number {
    return this.results.size;
  }
}
