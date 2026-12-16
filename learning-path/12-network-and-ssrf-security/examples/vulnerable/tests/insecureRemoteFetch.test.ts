import { describe, expect, it } from 'vitest';
import {
  followAnyReference,
  permissiveParserConfig,
  reconnectByHost,
  tlsCanBeDisabled,
} from '../src/insecureRemoteFetch.js';

/** Content-controlled URLs become requests with no policy at all. */
describe('vulnerable remote fetching (demonstration only)', () => {
  it('enables external entities and follows any scheme', () => {
    expect(permissiveParserConfig()).toEqual({ resolveExternalEntities: true, loadExternalDtd: true });
    expect(followAnyReference('file:///etc/passwd')).toContain('file:///etc/passwd');
  });

  it('lets the caller weaken TLS and ignores the checked address', () => {
    expect(tlsCanBeDisabled(false)).toBe(true);
    expect(reconnectByHost('preview.example', '93.184.216.34')).toContain('preview.example');
  });
});
