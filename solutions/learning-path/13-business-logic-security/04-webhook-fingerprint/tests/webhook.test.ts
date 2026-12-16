import { describe, expect, it } from "vitest";
import { IdempotentWebhook, type PaymentEvent } from "../src/webhook";

function event(id: string, overrides: Partial<PaymentEvent> = {}): PaymentEvent {
  return {
    id,
    tenantId: "tenant-a",
    userId: "user-1",
    amountCents: 500,
    ...overrides,
  };
}

const allowAll = () => true;

describe("Exercise 4 solution — keyed and authorized webhooks", () => {
  it("returns the stored outcome for the same key and parameters", () => {
    const webhook = new IdempotentWebhook(allowAll);
    const first = event("evt_1");

    expect(webhook.handle(first)).toEqual({
      status: "processed",
      outcome: "charged-500",
    });
    expect(webhook.handle(first)).toEqual({
      status: "duplicate",
      outcome: "charged-500",
    });
  });

  it("rejects a reused key with different parameters", () => {
    const webhook = new IdempotentWebhook(allowAll);

    webhook.handle(event("evt_1"));
    expect(webhook.handle(event("evt_1", { amountCents: 99_999 })).status).toBe(
      "parameter_mismatch"
    );
  });

  it("authorizes before consulting the cache", () => {
    const webhook = new IdempotentWebhook((tenantId) => tenantId === "tenant-a");
    const first = event("evt_1");

    expect(webhook.handle(first).status).toBe("processed");
    expect(
      webhook.handle(event("evt_1", { tenantId: "tenant-b" })).status
    ).toBe("forbidden");
  });

  it("does not collide across tenants", () => {
    const webhook = new IdempotentWebhook(allowAll);

    expect(webhook.handle(event("evt_1")).status).toBe("processed");
    expect(
      webhook.handle(event("evt_1", { tenantId: "tenant-b" })).status
    ).toBe("processed");
  });
});
