import { describe, expect, it } from 'vitest';
import { createVerificationService } from '../src/verification.js';

/**
 * Verification proves mailbox control. The tests below check that the proof
 * is temporary and single use — otherwise it's just a permanent back door.
 */
describe('email verification', () => {
  it('confirms a valid token', () => {
    const service = createVerificationService();
    const token = service.request('user@example.test');
    expect(service.confirm('user@example.test', token)).toBe(true);
  });

  it('rejects a replay', () => {
    const service = createVerificationService();
    const token = service.request('user@example.test');
    expect(service.confirm('user@example.test', token)).toBe(true);
    // The second call is the attacker reusing a leaked link.
    expect(service.confirm('user@example.test', token)).toBe(false);
  });

  it('rejects an expired token', () => {
    let time = 1000;
    const service = createVerificationService(() => time);
    const token = service.request('user@example.test');
    time += 11 * 60 * 1000;
    // Ten minutes was the lab TTL. A token that never expires is a forever key.
    expect(service.confirm('user@example.test', token)).toBe(false);
  });
});
