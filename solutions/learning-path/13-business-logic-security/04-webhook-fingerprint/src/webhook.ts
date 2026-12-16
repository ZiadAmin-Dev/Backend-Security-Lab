// SOLUTION 4 — complete corrected code for Exercise 4.
export interface PaymentEvent {
  id: string;
  tenantId: string;
  userId: string;
  amountCents: number;
}

export type HandleStatus =
  | "forbidden"
  | "parameter_mismatch"
  | "duplicate"
  | "processed";

interface StoredRecord {
  fingerprint: string;
  state: "processing" | "done";
  outcome: string;
}

export class IdempotentWebhook {
  private readonly records = new Map<string, StoredRecord>();

  // Authorization is injected: the caller decides which tenants are allowed.
  constructor(private readonly isAuthorized: (tenantId: string) => boolean) {}

  handle(event: PaymentEvent): { status: HandleStatus; outcome?: string } {
    // Authorize FIRST. A cached result is still someone else's data.
    if (!this.isAuthorized(event.tenantId)) return { status: "forbidden" };

    // The key is tenant-scoped, so two tenants cannot collide.
    const key = `${event.tenantId}:${event.id}`;
    const fingerprint = `${event.userId}:${event.amountCents}`;

    const existing = this.records.get(key);
    if (existing) {
      if (existing.fingerprint !== fingerprint) {
        return { status: "parameter_mismatch" };
      }
      return { status: "duplicate", outcome: existing.outcome };
    }

    // Claim the key before the external side effect. In production this is a
    // durable insert with a UNIQUE constraint and a processing state.
    this.records.set(key, { fingerprint, state: "processing", outcome: "" });

    const outcome = `charged-${event.amountCents}`;
    const stored = this.records.get(key);
    if (stored) {
      stored.state = "done";
      stored.outcome = outcome;
    }
    return { status: "processed", outcome };
  }
}
