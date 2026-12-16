// SECURE — teaching example.
import { MemorySeatStore } from "./store";

export function reserveSeat(store: MemorySeatStore): boolean {
  // The check and the write are one call. A second request that arrives
  // "at the same time" simply sees the updated count.
  return store.tryReserve();
}
