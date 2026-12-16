/**
 * Hashing is one-way; encryption is reversible. Passwords get a slow password
 * hash (Stage 04), not encryption. Fields you must read back get authenticated
 * encryption — here AES-256-GCM with a 12-byte nonce and a fake lab key.
 *
 * Keep the key away from the data, rotate it on a schedule or a compromise,
 * and never store it in source or a checked-in config file. TLS protects data
 * in transit; none of this makes an authorization check unnecessary.
 */

import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

export type Protection = 'hash' | 'encrypt' | 'plain';

export function protectionFor(purpose: 'password' | 'email' | 'theme' | 'apiKey'): Protection {
  switch (purpose) {
    case 'password': return 'hash'; // never reversible, slow KDF in Stage 04
    case 'email': return 'encrypt'; // must be read and matched
    case 'apiKey': return 'hash'; // verify, never display
    case 'theme': return 'plain'; // not sensitive
  }
}

export function authenticatedMode(mode: string): boolean {
  // GCM and CCM provide integrity as well as confidentiality. ECB encrypts
  // identical blocks identically and leaks structure.
  return ['aes-256-gcm', 'aes-128-gcm', 'aes-256-ccm'].includes(mode.toLowerCase());
}

export function encrypt(plaintext: string, key: Buffer): { nonce: string; ciphertext: string; tag: string } {
  // A fresh random nonce per value. Reusing one with GCM destroys its safety.
  const nonce = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, nonce);
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  return { nonce: nonce.toString('hex'), ciphertext: ciphertext.toString('hex'), tag: cipher.getAuthTag().toString('hex') };
}

export function decrypt(value: { nonce: string; ciphertext: string; tag: string }, key: Buffer): string {
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(value.nonce, 'hex'));
  decipher.setAuthTag(Buffer.from(value.tag, 'hex'));
  // A modified tag throws. That is the integrity check doing its job.
  return Buffer.concat([decipher.update(Buffer.from(value.ciphertext, 'hex')), decipher.final()]).toString('utf8');
}

export function rotationNeeded(ageDays: number, uses: number, compromised: boolean): boolean {
  return compromised || ageDays > 90 || uses > 1_000_000;
}

export function keysSeparateFromData(keyStoredWithData: boolean, sameFile: boolean): boolean {
  return !keyStoredWithData && !sameFile;
}

export function secretHardcoded(source: string): boolean {
  return /(password|secret|api[_-]?key)\s*[:=]\s*['"][^'"]+['"]/i.test(source);
}
