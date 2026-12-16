// VULNERABLE — teaching example only.
export async function retryImmediately<T>(call: () => Promise<T>, attempts = 3): Promise<T> {
  let last: unknown;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      return await call();
    } catch (error) {
      // Straight back into the failing dependency, with no delay or memory.
      last = error;
    }
  }
  throw last;
}
