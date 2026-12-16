// VULNERABLE — teaching example only.
// Every delivery is treated as a brand-new payment, and there is no quota.
export interface WebhookEvent {
  id: string;
  amountCents: number;
  tenantId: string;
  userId: string;
}

export class VulnerableWebhookProcessor {
  private readonly charges: number[] = [];

  get chargeCount(): number {
    return this.charges.length;
  }

  handle(event: WebhookEvent): string {
    // A retry of the same event will call this again. Nothing remembers it.
    this.charges.push(event.amountCents);
    return "ok";
  }
}
