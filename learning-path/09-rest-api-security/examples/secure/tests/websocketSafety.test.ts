import { describe, expect, it } from 'vitest';
import {
  allowUpgrade,
  authorizeMessage,
  shouldCloseOnLogout,
  withinPayloadLimit,
} from '../src/websocketSafety.js';

const good = {
  scheme: 'wss' as const,
  origin: 'https://app.example.test',
  sessionValid: true,
  tokenInUrl: false,
};

/** A browser will attach cookies to all of these requests. Only the origin differs. */
describe('WebSocket security', () => {
  it('accepts only a validated upgrade', () => {
    expect(allowUpgrade(good)).toBe(true);
    expect(allowUpgrade({ ...good, scheme: 'ws' })).toBe(false);
    expect(allowUpgrade({ ...good, origin: 'https://evil.test' })).toBe(false);
    expect(allowUpgrade({ ...good, origin: undefined })).toBe(false);
    expect(allowUpgrade({ ...good, tokenInUrl: true })).toBe(false);
    expect(allowUpgrade({ ...good, sessionValid: false })).toBe(false);
  });

  it('authorizes each message, not just the connection', () => {
    const reader = { roles: ['reader'] };
    expect(authorizeMessage(reader, 'subscribe')).toBe(true);
    expect(authorizeMessage(reader, 'delete')).toBe(false);
    expect(authorizeMessage({ roles: ['admin'] }, 'delete')).toBe(true);
  });

  it('bounds frames and closes connections on logout', () => {
    expect(withinPayloadLimit(1024)).toBe(true);
    expect(withinPayloadLimit(1024 * 1024)).toBe(false);
    expect(shouldCloseOnLogout('session-a', 'session-a')).toBe(true);
    expect(shouldCloseOnLogout('session-a', 'session-b')).toBe(false);
  });
});
