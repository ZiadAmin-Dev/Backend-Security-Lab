import { describe, expect, it } from 'vitest';
import { decodeProtectedHeader } from 'jose';
import { createTokenService } from '../src/jwt.js';

/**
 * A JWT is only as good as the checks around it. Every test here tries to
 * smuggle something past those checks so we know they actually fire.
 */
describe('signed token validation', () => {
  const service = createTokenService();

  it('signs and verifies a well-formed access token', async () => {
    const token = await service.sign({ subject: 'user-1' });
    const payload = await service.verify(token);
    expect(payload.sub).toBe('user-1');
    expect(payload.typ).toBe('access');
  });

  it('rejects a token used as the wrong type', async () => {
    // An access token must never be accepted as proof of authentication.
    const token = await service.sign({ subject: 'user-1' });
    await expect(service.verify(token, 'id')).rejects.toThrow('Wrong token type');
  });

  it('rejects an expired token', async () => {
    const token = await service.sign({ subject: 'user-1', expiresInSeconds: -10 });
    await expect(service.verify(token)).rejects.toThrow();
  });

  it('rejects a token that is not yet valid', async () => {
    const token = await service.sign({
      subject: 'user-1',
      notBeforeDelaySeconds: 60,
    });
    await expect(service.verify(token)).rejects.toThrow();
  });

  it('refuses alg none instead of trusting the header', async () => {
    const header = Buffer.from(JSON.stringify({ alg: 'none' })).toString('base64url');
    const payload = Buffer.from(JSON.stringify({ typ: 'access' })).toString('base64url');
    const forged = `${header}.${payload}.`;
    await expect(service.verify(forged)).rejects.toThrow();
  });

  it('refuses an unknown key id', async () => {
    const header = Buffer.from(
      JSON.stringify({ alg: 'HS256', kid: 'attacker-key' }),
    ).toString('base64url');
    const payload = Buffer.from(JSON.stringify({ typ: 'access' })).toString('base64url');
    await expect(service.verify(`${header}.${payload}.sig`)).rejects.toThrow(
      'Unknown key id',
    );
  });

  it('rejects a token from a different audience', async () => {
    const other = createTokenService(
      'https://issuer.example.test',
      'https://other-api.example.test',
    );
    const token = await other.sign({ subject: 'user-1' });
    await expect(service.verify(token)).rejects.toThrow();
  });

  it('rotates keys without invalidating live tokens', async () => {
    const oldToken = await service.sign({ subject: 'user-1' });
    service.rotateKey('lab-key-2', 'dummy-signing-secret-two-9876543210');
    const newToken = await service.sign({ subject: 'user-1' });

    expect((await decodeProtectedHeader(oldToken)).kid).toBe('lab-key-1');
    expect((await decodeProtectedHeader(newToken)).kid).toBe('lab-key-2');
    // Both still verify because we kept the old key in the ring.
    expect((await service.verify(oldToken)).sub).toBe('user-1');
    expect((await service.verify(newToken)).sub).toBe('user-1');
  });
});
