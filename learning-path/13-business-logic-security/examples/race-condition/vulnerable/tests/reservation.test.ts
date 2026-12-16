import { describe, expect, it } from "vitest";
import { MemorySeatStore } from "../src/store";
import { reserveSeat } from "../src/reservation";

// "Before" picture: this passes only while the TOCTOU window exists.
describe("vulnerable reservation — demonstrates overselling", () => {
  it("sells the last seat twice to two concurrent requests", async () => {
    const store = new MemorySeatStore(1, 5);

    const results = await Promise.all([reserveSeat(store), reserveSeat(store)]);

    // Both callers saw seats = 1, so both reported success.
    expect(results).toEqual([true, true]);
    expect(results.filter(Boolean)).toHaveLength(2); // invariant broken
  });
});
