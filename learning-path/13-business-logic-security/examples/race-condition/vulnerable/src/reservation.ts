// VULNERABLE — teaching example only.
// Read, decide, write. Two requests can both read the old value.
import { MemorySeatStore } from "./store";

export async function reserveSeat(store: MemorySeatStore): Promise<boolean> {
  const available = await store.readSeats(); // check
  if (available <= 0) return false;

  // The event loop can run another request between these two awaits.
  await store.writeSeats(available - 1); // act
  return true;
}
