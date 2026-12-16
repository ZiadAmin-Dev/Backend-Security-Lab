import { describe, expect, it } from 'vitest';
import { createTokenService } from '../src/jwt.js';
import { verifyIdToken } from '../src/oidc.js';

/**
 * OIDC adds meaning to a signed token. These checks make sure the meaning is
 * bound to the login session instead of being any old JWT we received.
 */
describe('OIDC ID token validation', () => {
  const service = createTokenService();

  it('accepts an ID token with the expected nonce', async () => {
    const token = await service.sign({
      subject: 'user-1',
      type: 'id',
      claims: { nonce: 'nonce-123456' },
    });
    const payload = await verifyIdToken(service, token, 'nonce-123456');
    expect(payload.sub).toBe('user-1');
  });

  it('rejects a nonce from another browser session', async () => {
    const token = await service.sign({
      subject: 'user-1',
      type: 'id',
      claims: { nonce: 'nonce-123456' },
    });
    await expect(verifyIdToken(service, token, 'attacker-nonce')).rejects.toThrow(
      'Nonce mismatch',
    );
  });

  it('refuses an access token in place of an ID token', async () => {
    const token = await service.sign({ subject: 'user-1' });
    await expect(verifyIdToken(service, token, 'nonce-123456')).rejects.toThrow(
      'Wrong token type',
    );
  });
});
