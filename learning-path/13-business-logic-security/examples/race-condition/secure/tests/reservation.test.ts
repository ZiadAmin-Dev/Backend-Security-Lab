import { describe, expect, it } from "vitest";
import { MemorySeatStore } from "../src/store";
import { reserveSeat } from "../src/reservation";

// The rule: successes never exceed capacity, however requests are scheduled.
describe("secure reservation", () => {
  it("lets exactly one of two concurrent requests have the last seat", async () => {
    const store = new MemorySeatStore(1);

    const results = await Promise.all([reserveSeat(store), reserveSeat(store)]);

    expect(results.filter(Boolean)).toHaveLength(1);
    expect(store.seats).toBe(0);
  });

  it("keeps refusing once the count is zero", () => {
    const store = new MemorySeatStore(1);

    expect(reserveSeat(store)).toBe(true);
    expect(reserveSeat(store)).toBe(false);
    expect(store.seats).toBe(0);
  });

  it("allows exactly capacity successes for capacity seats", () => {
    const store = new MemorySeatStore(3);
    const results = Array.from({ length: 10 }, () => reserveSeat(store));

    expect(results.filter(Boolean)).toHaveLength(3);
    expect(store.seats).toBe(0);
  });
});
