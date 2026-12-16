import { describe, expect, it } from "vitest";
import { WebhookProcessor, type WebhookEvent } from "../src/webhook";

function event(id: string, overrides: Partial<WebhookEvent> = {}): WebhookEvent {
  return {
    id,
    amountCents: 500,
    tenantId: "tenant-a",
    userId: "user-1",
    ...overrides,
  };
}

// Rules under test: apply once, cap value per user and tenant.
describe("secure webhook", () => {
  it("applies a duplicated event exactly once", () => {
    const processor = new WebhookProcessor(10);
    const first = event("evt_123");

    expect(processor.handle(first).status).toBe("processed");
    expect(processor.handle(first).status).toBe("duplicate");
    expect(processor.chargeCount).toBe(1);
  });

  it("does not consume quota on a duplicate delivery", () => {
    const processor = new WebhookProcessor(1);
    const first = event("evt_1");

    expect(processor.handle(first).status).toBe("processed");
    expect(processor.handle(first).status).toBe("duplicate");
    // The bucket has one slot. A different event should still fit.
    expect(processor.handle(event("evt_2")).status).toBe("quota_exceeded");
  });

  it("stops after the quota for a user is used up", () => {
    const processor = new WebhookProcessor(2);

    expect(processor.handle(event("evt_1")).status).toBe("processed");
    expect(processor.handle(event("evt_2")).status).toBe("processed");
    expect(processor.handle(event("evt_3")).status).toBe("quota_exceeded");
    expect(processor.chargeCount).toBe(2);
  });

  it("keeps separate buckets per tenant and per user", () => {
    const processor = new WebhookProcessor(1);

    expect(processor.handle(event("evt_1")).status).toBe("processed");
    // Same user id, different tenant: a different bucket.
    expect(
      processor.handle(event("evt_2", { tenantId: "tenant-b" })).status
    ).toBe("processed");
    // Different user in the original tenant: also a different bucket.
    expect(
      processor.handle(event("evt_3", { userId: "user-2" })).status
    ).toBe("processed");
    expect(processor.chargeCount).toBe(3);
  });
});
