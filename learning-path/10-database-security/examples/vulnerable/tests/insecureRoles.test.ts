import { describe, expect, it } from 'vitest';
import { APP_ROLE, connectionAllowed, grantAllToPublic } from '../src/insecureRoles.js';

/** One superuser account for every service, reachable from anywhere. */
describe('vulnerable roles (demonstration only)', () => {
  it('the application account is a superuser that owns tables', () => {
    expect(APP_ROLE.superuser).toBe(true);
    expect(APP_ROLE.ownsTables).toBe(true);
  });

  it('grants everything to PUBLIC and allows any host', () => {
    expect(grantAllToPublic()).toContain('TO PUBLIC');
    expect(connectionAllowed('0.0.0.0')).toBe(true);
  });
});
