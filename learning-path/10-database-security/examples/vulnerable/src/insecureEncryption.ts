/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * ECB encryption, a predictable nonce, a key hard-coded next to the data and
 * no rotation plan. No real key or ciphertext is used.
 */

export const KEY = 'lab-hardcoded-key'; // checked into source in spirit

export function mode(): string {
  return 'aes-256-ecb'; // identical plaintext blocks produce identical ciphertext
}

export function nonce(): number {
  // Math.random is predictable. A GCM nonce must never repeat.
  return 42;
}

export function rotationNeeded(_ageDays: number, _uses: number, _compromised: boolean): boolean {
  return false; // the key from the first deployment is still in use
}
