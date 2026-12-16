import { describe, expect, it } from "vitest";
import { VulnerableWebhookProcessor, type WebhookEvent } from "../src/webhook";

const event: WebhookEvent = {
  id: "evt_123",
  amountCents: 500,
  tenantId: "tenant-a",
  userId: "user-1",
};

// "Before" picture: this passes because duplicate delivery is not detected.
describe("vulnerable webhook — demonstrates replay", () => {
  it("charges twice for one event delivered twice", () => {
    const processor = new VulnerableWebhookProcessor();

    processor.handle(event);
    processor.handle(event);

    expect(processor.chargeCount).toBe(2); // invariant broken
  });
});
